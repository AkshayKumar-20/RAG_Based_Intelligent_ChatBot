import pytest
from app.rag.answer_generator import answer_generator
from app.rag.retriever import retriever

@pytest.mark.asyncio
async def test_retrieval_returns_grounded_chunks():
    chunks = await retriever.retrieve(query="What is the hostel curfew time?")
    assert len(chunks) > 0
    assert any("Hostel" in c.get("category", "") or "hostel" in c.get("documentTitle", "").lower() for c in chunks)

@pytest.mark.asyncio
async def test_grounded_answer_generation():
    res = await answer_generator.generate(question="What are the B.Tech CSE tuition fees?")
    assert res["was_answered"] is True
    assert len(res["sources"]) > 0
    assert "1,25,000" in res["answer"] or "tuition" in res["answer"].lower()

@pytest.mark.asyncio
async def test_hallucination_guardrail_on_unrelated_query():
    res = await answer_generator.generate(question="What is the population of Mars in 2050?")
    assert res["was_answered"] is False
    assert len(res["sources"]) == 0
    assert "not contain enough information" in res["answer"].lower() or "apologize" in res["answer"].lower()
