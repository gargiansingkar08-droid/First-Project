"""Semantic similarity matching for Campus Lost & Found using Google GenAI."""

from __future__ import annotations

import json
import os
from typing import Any, Optional

from google import genai
from google.genai import types


def analyze_lost_item_image(
    client: genai.Client,
    image_bytes: bytes,
    mime_type: str = "image/jpeg",
) -> dict[str, Any]:
    """Use Gemini Vision to extract structured visual metadata from a lost-item photo."""
    prompt = (
        "Analyze this lost-item photograph for a campus Lost & Found search engine. "
        "Describe its item type, colors, materials, visible brand/markings, and accessories "
        "so this metadata can be appended to a search query."
    )

    schema = types.Schema(
        type=types.Type.OBJECT,
        properties={
            "visual_summary": types.Schema(type=types.Type.STRING),
            "visual_attributes": types.Schema(
                type=types.Type.ARRAY,
                items=types.Schema(type=types.Type.STRING),
            ),
            "appended_search_clause": types.Schema(type=types.Type.STRING),
        },
        required=["visual_summary", "visual_attributes", "appended_search_clause"],
    )

    response = client.models.generate_content(
        model="gemini-4-hydrogen",
        contents=[
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            prompt,
        ],
        config=types.GenerateContentConfig(
            thinking_config=types.ThinkingConfig(
                thinking_level=types.ThinkingLevel.LOW
            ),
            response_mime_type="application/json",
            response_schema=schema,
        ),
    )

    return json.loads((response.text or "{}").strip())


def match_lost_item(
    lost_description: str,
    found_items: list[dict[str, Any]],
    image_bytes: Optional[bytes] = None,
    image_mime_type: str = "image/jpeg",
    min_score: int = 25,
    api_key: Optional[str] = None,
) -> list[dict[str, Any]]:
    """Rank found items by semantic (and optional visual) similarity using Gemini.

    Args:
        lost_description: User's natural-language description of their lost item
            (e.g., "black backpack").
        found_items: List of candidate found-item records from the database. Each
            dict should include an "id" key and descriptive fields such as
            "title", "category", "color", "description", and "locationFound".
        image_bytes: Optional raw bytes of a photo uploaded by the user.
        image_mime_type: MIME type of ``image_bytes`` (default "image/jpeg").
        min_score: Minimum 0-100 similarity score required to keep a match.
        api_key: Optional explicit Gemini API key; defaults to ``GEMINI_API_KEY``.

    Returns:
        A list of matched items sorted descending by ``similarity_score``, each
        containing ``item_id``, ``similarity_score``, ``match_strength``,
        ``reasoning``, ``matched_attributes``, and the original ``item`` dict.
    """
    client = genai.Client(api_key=api_key or os.environ["GEMINI_API_KEY"])

    enriched_query = lost_description.strip()
    vision_metadata: Optional[dict[str, Any]] = None

    if image_bytes:
        vision_metadata = analyze_lost_item_image(
            client, image_bytes, mime_type=image_mime_type
        )
        clause = vision_metadata.get("appended_search_clause", "")
        attrs = ", ".join(vision_metadata.get("visual_attributes", []))
        visual_suffix = f"{clause} ({attrs})".strip()
        enriched_query = (
            f"{enriched_query} — Visual metadata: {visual_suffix}"
            if enriched_query
            else f"Visual search: {visual_suffix}"
        )

    if not enriched_query:
        raise ValueError("Provide either lost_description or image_bytes.")

    match_schema = types.Schema(
        type=types.Type.OBJECT,
        properties={
            "matches": types.Schema(
                type=types.Type.ARRAY,
                items=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "item_id": types.Schema(type=types.Type.STRING),
                        "similarity_score": types.Schema(type=types.Type.INTEGER),
                        "match_strength": types.Schema(type=types.Type.STRING),
                        "reasoning": types.Schema(type=types.Type.STRING),
                        "matched_attributes": types.Schema(
                            type=types.Type.ARRAY,
                            items=types.Schema(type=types.Type.STRING),
                        ),
                    },
                    required=[
                        "item_id",
                        "similarity_score",
                        "match_strength",
                        "reasoning",
                        "matched_attributes",
                    ],
                ),
            )
        },
        required=["matches"],
    )

    prompt = (
        "Compare the lost-item query against the found-items database using "
        "semantic similarity, synonyms, and functional equivalence rather than "
        "exact keyword overlap (for example, 'black backpack' matches 'Charcoal "
        "Slim Laptop Commuter Bag'). Score plausible matches 0-100 and return "
        f"only items scoring >= {min_score}, ordered highest to lowest.\n\n"
        f"Enriched Search Query: {enriched_query}\n\n"
        f"Database Records:\n{json.dumps(found_items, indent=2)}"
    )

    contents: list[Any] = [prompt]
    if image_bytes:
        contents.insert(
            0, types.Part.from_bytes(data=image_bytes, mime_type=image_mime_type)
        )

    response = client.models.generate_content(
        model="gemini-4-hydrogen",
        contents=contents,
        config=types.GenerateContentConfig(
            thinking_config=types.ThinkingConfig(
                thinking_level=types.ThinkingLevel.LOW
            ),
            response_mime_type="application/json",
            response_schema=match_schema,
        ),
    )

    payload = json.loads((response.text or "{}").strip())
    items_by_id = {str(item["id"]): item for item in found_items if "id" in item}

    ranked: list[dict[str, Any]] = []
    for entry in payload.get("matches", []):
        item_id = str(entry.get("item_id", ""))
        score = max(0, min(100, int(entry.get("similarity_score", 0))))
        if item_id not in items_by_id or score < min_score:
            continue
        ranked.append(
            {
                "item_id": item_id,
                "similarity_score": score,
                "match_strength": entry.get("match_strength", "Possible Match"),
                "reasoning": entry.get("reasoning", ""),
                "matched_attributes": entry.get("matched_attributes", []),
                "vision_metadata": vision_metadata,
                "item": items_by_id[item_id],
            }
        )

    ranked.sort(key=lambda m: m["similarity_score"], reverse=True)
    return ranked
