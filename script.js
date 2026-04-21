window.onload = () => {
    document.getElementById("result").style.display = "none";
};

async function upload() {

    let file = document.getElementById("resume").files[0];
    let jobRole = document.getElementById("jobRole").value;

    if (!file) {
        alert("Please upload a resume!");
        return;
    }

    // 🔄 show loader
    document.getElementById("loader").style.display = "block";
    document.getElementById("result").innerHTML = "";
    document.getElementById("result").style.display = "block";
    document.getElementById("scoreBox").style.display = "none";

    try {
        let formData = new FormData();
        formData.append("resume", file);
        formData.append("job_role", jobRole);

        let response = await fetch("http://127.0.0.1:5000/analyze", {
            method: "POST",
            body: formData
        });

        let data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        // 🔄 hide loader
        document.getElementById("loader").style.display = "none";

        // 🔥 LIST FORMAT
        function list(items) {
            if (!items || items.length === 0) return "<li>No data</li>";
            return items.map(i => `<li>➤ ${i}</li>`).join("");
        }

        // 🎯 MATCH TEXT
        let match = data.match_score || 60;
        let matchText = "";

        if (match > 75) matchText = "Excellent match for this role 🚀";
        else if (match > 60) matchText = "Good fit with some improvements 👍";
        else matchText = "Needs improvement for this role ⚠️";

        // 🎨 UI RENDER
        document.getElementById("result").innerHTML = `
            <div class="grid fade-in">

                <div class="card green">
                    <h2>💪 Strengths</h2>
                    <ul>${list(data.strengths)}</ul>
                </div>

                <div class="card red">
                    <h2>⚠️ Weaknesses</h2>
                    <ul>${list(data.weaknesses)}</ul>
                </div>

                <div class="card yellow">
                    <h2>📉 Missing Skills</h2>
                    <ul>${list(data.missing_skills)}</ul>
                </div>

                <div class="card blue">
                    <h2>💼 Job Role</h2>
                    <p><b>${data.job_role || "Not specified"}</b></p>
                </div>

                <div class="card purple">
                    <h2>🧠 Suggestions</h2>
                    <ul>${list(data.suggestions)}</ul>
                </div>

                <div class="card cyan">
                    <h2>🎯 Job Match</h2>
                    <p style="font-size:22px;"><b>${match}% Match</b></p>
                    <p>${matchText}</p>
                </div>

            </div>

            <!-- DOWNLOAD BUTTON -->
            <div style="text-align:center; margin-top:30px;">
                <button onclick="downloadPDF()" style="width:auto; padding:12px 25px;">
                    📥 Download Report
                </button>
            </div>
        `;

        // 📊 SMART SCORE
        let score = data.score;

        if (!score) {
            score = 50;
            score += (data.strengths?.length || 0) * 5;
            score -= (data.weaknesses?.length || 0) * 3;
            score -= (data.missing_skills?.length || 0) * 2;

            if (score > 100) score = 100;
            if (score < 30) score = 30;
        }

        // 📊 SHOW SCORE
        document.getElementById("scoreBox").style.display = "block";
        document.getElementById("progressBar").style.width = score + "%";
        document.getElementById("scoreText").innerText = score + "/100";

    } catch (err) {
        document.getElementById("loader").style.display = "none";
        alert("Something went wrong!");
        console.error(err);
    }
}

// 📄 DOWNLOAD PDF FUNCTION
function downloadPDF() {
    const element = document.getElementById("result");

    const opt = {
        margin: 0.5,
        filename: 'AI_Resume_Report.pdf',
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
}