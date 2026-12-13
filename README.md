<h1 align="center">WanderWise AI</h1>

<p align="center">Adventure trip planner built with Node.js and Gemini, with a Docker deployment pipeline on AWS EC2.</p>

<p align="center">
  <a href="https://wanderwise-ai-chatbot.onrender.com"><img alt="Open live demo" src="https://img.shields.io/badge/Open_live_demo-087F68?style=for-the-badge"></a>
</p>

<p align="center">
  <a href="#quick-start">Run locally</a> · <a href="#deployment">Deployment</a> · <a href="terraform/main.tf">Terraform</a>
</p>

<h2 align="center">Tech stack</h2>

<h3 align="center">Cloud &amp; DevOps</h3>

<p align="center">
  <img alt="AWS" src="https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&amp;logo=amazonwebservices&amp;logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&amp;logo=docker&amp;logoColor=white">
  <img alt="Jenkins" src="https://img.shields.io/badge/Jenkins-D24939?style=for-the-badge&amp;logo=jenkins&amp;logoColor=white">
  <img alt="Terraform" src="https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&amp;logo=terraform&amp;logoColor=white">
</p>

<h3 align="center">Frontend &amp; backend</h3>

<p align="center">
  <img alt="HTML" src="https://img.shields.io/badge/HTML-E34F26?style=for-the-badge&amp;logo=html5&amp;logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-663399?style=for-the-badge&amp;logo=css&amp;logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&amp;logo=javascript&amp;logoColor=black">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-39753D?style=for-the-badge&amp;logo=nodejs&amp;logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-303030?style=for-the-badge&amp;logo=express&amp;logoColor=white">
</p>

<h3 align="center">Monitoring &amp; version control</h3>

<p align="center">
  <img alt="Prometheus" src="https://img.shields.io/badge/Prometheus-E6522C?style=for-the-badge&amp;logo=prometheus&amp;logoColor=white">
  <img alt="Grafana" src="https://img.shields.io/badge/Grafana-F46800?style=for-the-badge&amp;logo=grafana&amp;logoColor=white">
  <img alt="Git" src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&amp;logo=git&amp;logoColor=white">
  <img alt="GitHub" src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&amp;logo=github&amp;logoColor=white">
</p>

<h3 align="center">AI integration</h3>

<p align="center">
  <img alt="Google Gemini" src="https://img.shields.io/badge/Google_Gemini-5846BA?style=for-the-badge&amp;logo=googlegemini&amp;logoColor=white">
</p>

## Planner preview

![WanderWise trip planner](public/img/preview-home.png)

## Try a trip

> Plan a four-day trip to Manali for two people with a total budget of ₹15,000. Include one beginner-friendly hike, a rainy-day alternative and a daily cost breakdown.

Choose a suggested trip or write your own. Add the duration, group size and budget to get a day-by-day itinerary with activity ideas, packing tips and estimated costs. Each request starts a fresh conversation, so include all constraints when revising a plan. Check prices, weather and trail conditions before travelling.

<details>
<summary>About and contact pages</summary>

| About | Contact |
|---|---|
| ![About WanderWise](public/img/preview-about.png) | ![EmailJS contact form](public/img/preview-contact.png) |

</details>

## How it works

The [Express server](index.js) renders EJS pages and sends trip requests to Gemini 2.5 Flash-Lite. The browser sends a message to Express, keeping the Gemini key on the server. The contact form uses EmailJS separately.

```mermaid
flowchart LR
    A[Browser] -->|POST /chat| B[Express]
    B -->|Trip request| C[Gemini]
    C -->|Itinerary| B
    B -->|JSON reply| A
```

## Quick start

Install Git, Node.js and npm. Create a [Gemini API key](https://aistudio.google.com/apikey) for chat requests.

```bash
git clone https://github.com/AnupPandey04/WanderWise-AI---chatbot.git
cd WanderWise-AI---chatbot
```

Create a local `.env` file in the project root and replace the placeholder. Keep this file out of version control.

```dotenv
GEMINI_API_KEY=your_key_here
```

Choose one way to start the app, then open [localhost:3000](http://localhost:3000).

**Node.js**

```bash
npm ci
npm start
```

**Docker**

```bash
docker build -t wanderwise .
docker run --rm --env-file .env -p 3000:3000 wanderwise
```

### Verify the app

| Endpoint | What to check |
|---|---|
| [GET /health](http://localhost:3000/health) | A JSON status confirms that Express is running. |
| POST /chat | Send a JSON message and check the `reply` field for an itinerary. |

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Plan a two-day hiking trip near Manali."}'
```

A healthy server can still encounter Gemini quota or service errors. The chat endpoint currently returns these messages in the reply body with HTTP 200, so inspect the content when testing.

## Deployment

The public demo runs on Render. The AWS setup demonstrates automated container deployment and host monitoring on a separate EC2 instance in Mumbai.

```mermaid
flowchart TD
    G[Push to main] -->|GitHub webhook| J[Jenkins]
    J --> B[Build Docker image]
    B --> R[Replace container on EC2]
    T[Terraform] -->|Manages instance| E[EC2 host]
    E -->|Runs| R
    E --> N[Node Exporter]
    P[Prometheus] -->|Scrapes metrics| N
    D[Grafana] -->|Queries| P
```

### Jenkins pipeline

The [Jenkinsfile](Jenkinsfile) checks out `main`, builds the [Docker image](Dockerfile), stops and removes the previous container, cleans up unused Docker resources and starts the replacement. Jenkins supplies `GEMINI_API_KEY` from its credentials store and maps host port `80` to container port `3000`.

The replacement strategy can briefly interrupt traffic. The pipeline currently has no automated test or rollback stage.

### Infrastructure and monitoring

The [Terraform configuration](terraform/main.tf) manages an existing EC2 instance imported into state. It references the existing network and security group. To review the configuration locally, run the following from the repository root.

```bash
cd terraform
terraform init
terraform validate
```

For an existing deployment, import the instance only if it is absent from the selected state. Use your own instance ID and review `terraform plan` before applying changes. Keep credentials and state files private.

Prometheus collects CPU, memory, disk, network and uptime metrics from Node Exporter. Grafana displays these host metrics. Chat latency and Gemini success rates require separate application instrumentation.

---

Built by **Anup Pandey** · [GitHub](https://github.com/AnupPandey04) · [LinkedIn](https://www.linkedin.com/in/anup-pandey-/) · [MIT License](LICENSE)
