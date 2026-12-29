const const CIF_FILE = "fold_catalase_model_0.cif";


let viewer = null;
let isSpinning = false;

const loadingOverlay = document.getElementById("loading-overlay");
const errorOverlay = document.getElementById("error-overlay");
const errorMessage = document.getElementById("error-message");
const styleButtons = document.querySelectorAll("[data-style]");
const resetButton = document.getElementById("btn-reset");
const spinButton = document.getElementById("btn-spin");

function showError(message) {
  loadingOverlay.classList.add("hidden");
  errorMessage.textContent = message;
  errorOverlay.classList.remove("hidden");
}

function applyStyle(styleType) {
  if (!viewer) return;

  viewer.removeAllSurfaces();
  viewer.setStyle({}, {});

  if (styleType === "cartoon") {
    viewer.setStyle({}, { cartoon: { color: "spectrum" } });
  } else if (styleType === "stick") {
    viewer.setStyle({}, { stick: { radius: 0.16, colorscheme: "Jmol" } });
  } else if (styleType === "surface") {
    viewer.setStyle({}, { cartoon: { color: "spectrum" } });
    viewer.addSurface($3Dmol.SurfaceType.VDW, {
      opacity: 0.78,
      color: "#cbd5e1"
    });
  }

  viewer.render();
}

async function initViewer() {
  // 로컬 파일(file://)로 직접 열었을 때 안내
  if (window.location.protocol === "file:") {
    showError(
      "브라우저 보안 정책으로 인해 로컬에서 index.html을 직접 열면 .cif 파일을 불러올 수 없습니다. GitHub Pages에 배포한 주소로 접속해 주세요."
    );
    return;
  }

  const container = document.getElementById("viewer-container");

  try {
    const response = await fetch(CIF_FILE);
    if (!response.ok) {
      throw new Error(`파일을 찾을 수 없습니다 (HTTP ${response.status}).`);
    }

    const cifData = await response.text();
    viewer = $3Dmol.createViewer(container, { backgroundColor: "#ffffff" });
    viewer.addModel(cifData, "cif");

    applyStyle("cartoon");
    viewer.zoomTo();
    viewer.render();

    loadingOverlay.classList.add("hidden");
  } catch (err) {
    showError(
      `${CIF_FILE} 파일을 불러오는 데 실패했습니다. 깃허브 저장소에 파일명이 정확히 '${CIF_FILE}'(소문자)로 업로드되었는지 확인해 주세요.`
    );
    console.error(err);
  }
}

// 보기 방식 전환 버튼 이벤트
styleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    styleButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    applyStyle(btn.dataset.style);
  });
});

// 시점 초기화 버튼
resetButton.addEventListener("click", () => {
  if (!viewer) return;
  viewer.zoomTo();
  viewer.render();
});

// 자동 회전 토글 버튼
spinButton.addEventListener("click", () => {
  if (!viewer) return;
  isSpinning = !isSpinning;
  viewer.spin(isSpinning ? "y" : false);
  spinButton.classList.toggle("active", isSpinning);
});

window.addEventListener("DOMContentLoaded", initViewer);
