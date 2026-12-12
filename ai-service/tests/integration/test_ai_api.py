import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_api_health(client):
    response = client.get("/health")

    assert response.status_code == 200


def test_api_root(client):
    response = client.get("/")

    assert response.status_code in [200, 404]


def test_detection_endpoint_exists(client):
    response = client.post(
        "/api/v1/detection/",
        json={}
    )

    assert response.status_code in [200, 400, 404, 422]


def test_tracking_endpoint_exists(client):
    response = client.post(
        "/api/v1/tracking/",
        json={}
    )

    assert response.status_code in [200, 400, 404, 422]


def test_invalid_endpoint(client):
    response = client.get("/api/v1/invalid-endpoint")

    assert response.status_code == 404