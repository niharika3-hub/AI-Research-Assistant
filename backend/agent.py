import os
import time
from dotenv import load_dotenv
from google import genai
from search import search_web

load_dotenv()

gemini_key = os.getenv("GEMINI_API_KEY")

if not gemini_key:
    raise ValueError("GEMINI_API_KEY was not found in .env")

client = genai.Client(api_key=gemini_key)

MODEL = "gemini-3.8-flash"


def generate_with_retry(prompt, retries=3):
    for attempt in range(retries):
        try:
            response = client.models.generate_content(
                model=MODEL,
                contents=prompt
            )
            return response

        except Exception as e:
            error_message = str(e)

            if "503" in error_message or "UNAVAILABLE" in error_message:
                if attempt < retries - 1:
                    wait_time = 3 * (attempt + 1)
                    print(
                        f"Gemini temporarily unavailable. "
                        f"Retrying in {wait_time} seconds..."
                    )
                    time.sleep(wait_time)
                else:
                    raise
            else:
                raise


def generate_queries(topic):
    prompt = f"""
You are an autonomous research planning agent.

The user wants to research this topic:

{topic}

Generate 4 different web search queries that will help
research this topic comprehensively.

Each query should investigate a different aspect.

Return ONLY the search queries, one per line.
Do not number them.
"""

    response = generate_with_retry(prompt)

    queries = response.text.strip().split("\n")

    return [
        query.strip("- ").strip()
        for query in queries
        if query.strip()
    ]


def collect_sources(queries):
    sources = []
    seen_urls = set()

    for query in queries:
        print("Searching:", query)

        results = search_web(query)

        for result in results:
            url = result.get("url")

            if not url or url in seen_urls:
                continue

            content = result.get("content", "")

            if not content:
                continue

            seen_urls.add(url)

            sources.append({
                "title": result.get(
                    "title",
                    "Untitled Source"
                ),
                "url": url,
                "content": content
            })

            if len(sources) >= 6:
                return sources

    return sources


def summarize_source(topic, source, index):
    content = source["content"][:2500]

    prompt = f"""
You are a research analyst.

Research topic:
{topic}

Analyze the following source.

SOURCE {index}

Title:
{source["title"]}

URL:
{source["url"]}

Content:
{content}

Provide a concise research summary.

Include:
- Main claims
- Important facts
- Useful evidence or findings
- Relevance to the research topic

Do not invent information.
Only use information contained in the source.

Keep the summary short and factual.
"""

    response = generate_with_retry(prompt)

    return f"""
SOURCE {index} SUMMARY:

{response.text.strip()}
"""


def summarize_sources(topic, sources):
    summaries = []

    for index, source in enumerate(sources, start=1):
        print(f"Summarizing source {index}/{len(sources)}...")

        try:
            summary = summarize_source(
                topic,
                source,
                index
            )

            summaries.append(summary)

        except Exception as e:
            print(
                f"Could not summarize source {index}: {e}"
            )

            summaries.append(
                f"""
SOURCE {index} SUMMARY:

Summary unavailable because the AI service
was temporarily unavailable.

Source title:
{source["title"]}
"""
            )

    return "\n".join(summaries)


def generate_final_report(topic, sources, summaries):
    source_list = ""

    for i, source in enumerate(sources, start=1):
        source_list += (
            f"[{i}] {source['title']} - {source['url']}\n"
        )

    prompt = f"""
You are the final research synthesis agent.

Research topic:
{topic}

You have analyzed multiple web sources.

SOURCE ANALYSIS:
{summaries}

SOURCE LIST:
{source_list}

Create a well-structured research report.

Requirements:

1. Start with a clear title.
2. Include an Executive Summary.
3. Organize the findings into useful sections.
4. Include important evidence and findings.
5. Mention limitations when appropriate.
6. Do not invent facts.
7. Use in-text citations such as [1], [2], [3].
8. Only use a citation number when the information
   comes from that source.
9. End with a References section.
10. Do not include Markdown links.
11. Keep the report readable and reasonably concise.

Return only the final report.
"""

    try:
        response = generate_with_retry(prompt)
        return response.text

    except Exception as e:
        print("Final report generation failed:", e)

        return f"""
# Research Report: {topic}

## Executive Summary

The research assistant collected and analyzed
multiple web sources related to the topic.

## Source Findings

{summaries}

## References

{source_list}

Note: The final AI synthesis was temporarily
unavailable because the Gemini service was busy.
The source findings above are still available.
"""


def research_topic(topic):
    print("\nStarting research...")
    print("Topic:", topic)

    queries = generate_queries(topic)

    print("\nGenerated queries:")
    for query in queries:
        print("-", query)

    sources = collect_sources(queries)

    print(f"\nCollected {len(sources)} sources.")

    if not sources:
        return {
            "topic": topic,
            "queries": queries,
            "sources": [],
            "summaries": "",
            "report": "No useful sources were found."
        }

    summaries = summarize_sources(
        topic,
        sources
    )

    print("\nGenerating final report...")

    report = generate_final_report(
        topic,
        sources,
        summaries
    )

    return {
        "topic": topic,
        "queries": queries,
        "sources": sources,
        "summaries": summaries,
        "report": report
    }