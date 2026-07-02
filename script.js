const root = document.documentElement;
const glow = document.querySelector(".cursor-glow");
const calculator = document.querySelector("#paintCalculator");
const reserveInput = document.querySelector("#reserve");
const reserveValue = document.querySelector("#reserveValue");
const areaResult = document.querySelector("#areaResult");
const litersResult = document.querySelector("#litersResult");
const cansResult = document.querySelector("#cansResult");
const leadForm = document.querySelector("#leadForm");
const formStatus = document.querySelector("#formStatus");

window.addEventListener("pointermove", (event) => {
  root.style.setProperty("--glow-x", `${event.clientX}px`);
  root.style.setProperty("--glow-y", `${event.clientY}px`);
  if (glow) glow.style.opacity = "1";
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

function formatNumber(value, digits = 1) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function calculatePaint() {
  const length = Number(document.querySelector("#wallLength").value) || 0;
  const height = Number(document.querySelector("#wallHeight").value) || 0;
  const openings = Number(document.querySelector("#openings").value) || 0;
  const coats = Number(document.querySelector("#coats").value) || 1;
  const yieldPerLiter = Number(document.querySelector("#paintType").value) || 8;
  const reserve = Number(reserveInput.value) || 0;
  const area = Math.max(length * height - openings, 0);
  const liters = (area * coats) / yieldPerLiter;
  const litersWithReserve = liters * (1 + reserve / 100);
  const cans = Math.max(Math.ceil(litersWithReserve / 2.5), 1);

  reserveValue.textContent = reserve;
  areaResult.textContent = `${formatNumber(area)} м²`;
  litersResult.textContent = `${formatNumber(litersWithReserve)} л`;
  cansResult.textContent = `${cans} ${getCanWord(cans)}`;
}

function getCanWord(number) {
  const mod10 = number % 10;
  const mod100 = number % 100;

  if (mod10 === 1 && mod100 !== 11) return "банка";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "банки";
  return "банок";
}

calculator.addEventListener("input", calculatePaint);
calculatePaint();

document.querySelectorAll(".texture-card").forEach((card) => {
  card.addEventListener("click", () => {
    const yieldValue = card.dataset.yield;
    const option = [...document.querySelector("#paintType").options].find(
      (item) => item.value === yieldValue
    );

    if (option) {
      document.querySelector("#paintType").value = yieldValue;
      calculatePaint();
      document.querySelector("#calculator").scrollIntoView({ behavior: "smooth" });
    }
  });
});

leadForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(leadForm).entries());
  const requests = JSON.parse(localStorage.getItem("imagineDecorRequests") || "[]");

  requests.push({
    ...data,
    createdAt: new Date().toISOString(),
    estimate: {
      area: areaResult.textContent,
      liters: litersResult.textContent,
      cans: cansResult.textContent,
    },
  });

  localStorage.setItem("imagineDecorRequests", JSON.stringify(requests));
  formStatus.textContent = "Заявка сохранена. Мы подготовим расчет и свяжемся с вами.";
  leadForm.reset();
});
