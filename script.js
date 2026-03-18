
let currentIftar = "";
let currentSehri = "";


function changeCity() {
    const city = document.getElementById('city-select').value;
    document.getElementById('display-city').innerText = city === "Dhaka" ? "ঢাকা" : 
                                                       city === "Chittagong" ? "চট্টগ্রাম" : 
                                                       city === "Sylhet" ? "সিলেট" : "রাজশাহী";
    fetchPrayerTimes(city);
}


async function fetchPrayerTimes(city) {
    try {
        const response = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=Bangladesh&method=1`);
        const data = await response.json();
        const times = data.data.timings;

        
        document.getElementById('fajr').innerText = times.Fajr;
        document.getElementById('dhuhr').innerText = times.Dhuhr;
        document.getElementById('asr').innerText = times.Asr;
        document.getElementById('maghrib').innerText = times.Maghrib;
        document.getElementById('isha').innerText = times.Isha;

        
        currentIftar = times.Maghrib;
        currentSehri = times.Fajr;

        document.getElementById('iftar-time-display').innerText = `আজকের ইফতার: ${currentIftar} PM`;
        document.getElementById('sehri-time-display').innerText = `সেহরির শেষ সময়: ${currentSehri} AM`;

    } catch (error) {
        console.error("Error fetching times:", error);
    }
}


function updateCountdowns() {
    if (!currentIftar || !currentSehri) return;

    const now = new Date();

    function calculate(targetTimeStr, elementId) {
        const [hours, minutes] = targetTimeStr.split(':');
        const target = new Date();
        target.setHours(parseInt(hours), parseInt(minutes), 0);

        let diff = target - now;
        
       
        if (diff < 0) {
            target.setDate(target.getDate() + 1);
            diff = target - now;
        }

        const h = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
        const m = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
        const s = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

        document.getElementById(elementId).innerText = `${h}:${m}:${s}`;
    }

    calculate(currentIftar, 'iftar-timer');
    calculate(currentSehri, 'sehri-timer');
}

// ইনিশিয়াল কল
setInterval(updateCountdowns, 1000);
fetchPrayerTimes("Dhaka");



let count = 0;
function countTasbeeh() {
    count++;
    document.getElementById('tasbeeh-count').innerText = count;
}
function resetTasbeeh() {
    count = 0;
    document.getElementById('tasbeeh-count').innerText = count;
}

function calculateZakat() {
    const totalWealth = parseFloat(document.getElementById('totalWealth').value);
    if (isNaN(totalWealth) || totalWealth <= 0) {
        document.getElementById('zakat-result').innerText = "অনুগ্রহ করে একটি বৈধ সম্পদ মূল্য লিখুন।";
        return;
    }
    const zakat = totalWealth * 0.025;
    document.getElementById('zakat-result').innerText = `আপনার জাকাত: ${zakat.toFixed(2)} টাকা`;

}



const tips = [
    "ইফতারে ভাজাপোড়া কমিয়ে বেশি করে খেজুর ও ফল খান।",
    "সেহরিতে পর্যাপ্ত পানি পান করুন যাতে সারাদিন হাইড্রেটেড থাকেন।",
    "অতিরিক্ত চিনিযুক্ত পানীয়র পরিবর্তে ডাব বা ফলের রস পান করুন।",
    "সেহরিতে প্রোটিন ও আঁশযুক্ত খাবার খাওয়ার চেষ্টা করুন।"
];

function suggestFood() {
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    document.getElementById('food-tip').innerText = `"${randomTip}"`;
}


function updateTimer() {
    const now = new Date();
    const iftarTime = new Date();
    iftarTime.setHours(18, 30, 0); 

    let diff = iftarTime - now;

    if (diff > 0) {
        let hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
        let mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
        let secs = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
        document.getElementById('timer').innerText = `${hours}:${mins}:${secs}`;
    } else {
        document.getElementById('timer').innerText = "মাশাআল্লাহ, ইফতারের সময় হয়েছে!";
    }
}

setInterval(updateTimer, 1000);


async function loadSurahList() {
    try {
        const res = await fetch('https://api.alquran.cloud/v1/surah');
        const data = await res.json();
        const select = document.getElementById('surah-select');
        
        data.data.forEach(surah => {
            let option = document.createElement('option');
            option.value = surah.number;
            option.text = `${surah.number}. ${surah.englishName} (${surah.name})`;
            select.appendChild(option);
        });
    } catch (err) {
        console.error("সূরা তালিকা লোড করতে ব্যর্থ:", err);
    }
}


async function loadSurah() {
    const surahNumber = document.getElementById('surah-select').value;
    const container = document.getElementById('quran-content');
    
    if (!surahNumber) return;

    container.innerHTML = `<div class="text-center py-10"><i class="fas fa-spinner fa-spin text-3xl text-emerald-600"></i><p>লোড হচ্ছে...</p></div>`;

    try {
        
        const [arRes, bnRes] = await Promise.all([
            fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`),
            fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/bn.bengali`)
        ]);
        const quranRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
        const arData = await arRes.json();
        const bnData = await bnRes.json();
        const quranData = await quranRes.json();

        let html = '';
        
        
        if (surahNumber != 1 && surahNumber != 9) {
            html += `<p class="text-center text-2xl font-arabic mb-8 text-emerald-800">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>`;
        }

        arData.data.ayahs.forEach((ayah, index) => {
            const bnAyah = bnData.data.ayahs[index];
            html += `
                <div class="mb-8 border-b border-gray-200 pb-4">
                    <div class="flex justify-between items-start gap-4 mb-2">
                        <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">${ayah.numberInSurah}</span>
                        <p class="text-right text-3xl leading-loose font-arabic text-gray-800" dir="rtl">
                            ${ayah.text}
                        </p>
                    </div>
                    <p class="text-left text-gray-600 text-sm leading-relaxed">
                        ${bnAyah.text}
                    </p>
                </div>
            `;
        });

        container.innerHTML = html;
        container.scrollTop = 0; 

    } catch (err) {
        container.innerHTML = `<p class="text-red-500 text-center">দুঃখিত, সূরাটি লোড করা সম্ভব হয়নি।</p>`;
    }
}


loadSurahList();

