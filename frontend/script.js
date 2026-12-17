async function startResearch() {
    const topic = document.getElementById("topic").value;
    const status = document.getElementById("status");
    const result = document.getElementById("result");

    if (!topic.trim()) {
        alert("Please enter a research topic.");
        return;
    }

    status.innerText = "🤖 AI is researching...";
    result.innerHTML = "";

    try {
        const response = await fetch(
            "http://127.0.0.1:8000/research",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    topic: topic
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                "Server error: " + response.status
            );
        }

        const data = await response.json();

        status.innerText = "✅ Research completed!";

        let sourcesHTML = "";

        data.sources.forEach((source, index) => {
            sourcesHTML += `
                <li class="source-item">
                    <a href="${source.url}" target="_blank">
                        <strong>[${index + 1}]</strong>
                        ${escapeHTML(source.title)}
                    </a>
                </li>
            `;
        });

        result.innerHTML = `
            <div class="report">

                <div class="report-section main-report">
                    <h2>📄 Research Report</h2>

                    <div class="report-content">
                        ${formatReport(data.report)}
                    </div>
                </div>

                <div class="report-section">
                    <h2>🔎 Research Queries</h2>

                    <ul class="query-list">
                        ${data.queries
                            .map(query => `
                                <li>${escapeHTML(query)}</li>
                            `)
                            .join("")}
                    </ul>
                </div>

                <div class="report-section">
                    <h2>🌐 Sources</h2>

                    <ol class="source-list">
                        ${sourcesHTML}
                    </ol>
                </div>

            </div>
        `;

    } catch (error) {
        status.innerText = "❌ Research failed.";

        result.innerHTML = `
            <div class="error-box">
                <strong>Error:</strong> ${escapeHTML(error.message)}
            </div>
        `;

        console.error(error);
    }
}


function formatReport(text) {

    let html = escapeHTML(text);

    html = html.replace(
        /^### (.*)$/gm,
        "<h3>$1</h3>"
    );

    html = html.replace(
        /^## (.*)$/gm,
        "<h2>$1</h2>"
    );

    html = html.replace(
        /^# (.*)$/gm,
        "<h1>$1</h1>"
    );

    html = html.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    html = html.replace(
        /^\* (.*)$/gm,
        "<li>$1</li>"
    );

    html = html.replace(
        /(<li>.*<\/li>)/g,
        "<ul>$1</ul>"
    );

    html = html.replace(
        /\n{2,}/g,
        "<br><br>"
    );

    html = html.replace(
        /\n/g,
        "<br>"
    );

    return html;
}


function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}