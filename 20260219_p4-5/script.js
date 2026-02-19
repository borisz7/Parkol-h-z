const result = document.getElementById("result");
const progressBar = document.getElementById("progressBar");

const zonePrices = { A:1000, B:800, C:600 };
const vehicleMultipliers = { auto:1, truck:1.2, van:1.1 };

const maxDaily = 15000;

const PAY_START = 8 * 60;
const PAY_END = 18 * 60;

function timeToMinutes(time){
    if(!time) return 0;
    const [h,m] = time.split(":").map(Number);
    return h*60 + m;
}

function calculate(){

    const zone = document.getElementById("zone").value;
    const vehicle = document.getElementById("vehicle").value;
    const start = timeToMinutes(document.getElementById("startTime").value);
    const end = timeToMinutes(document.getElementById("endTime").value);
    const discount = document.getElementById("discount").checked;

    if(end <= start){
        result.innerHTML = "";
        progressBar.style.width = "0%";
        return;
    }

    const chargeStart = Math.max(start, PAY_START);
    const chargeEnd = Math.min(end, PAY_END);

    if(chargeEnd <= chargeStart){
        result.innerHTML = `
            <div class="invoice">
                <h2>Parkolási számla</h2>
                <p>Fizetős időszakon kívül történt</p>
                <p class="total"><span>Fizetendő</span><span>0 Ft</span></p>
            </div>
        `;
        progressBar.style.width = "0%";
        return;
    }

    const totalMinutes = chargeEnd - chargeStart;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    let totalCost = 0;
    let currentHourPrice = zonePrices[zone];

    for(let i=0;i<hours;i++){
        totalCost += currentHourPrice;
        currentHourPrice *= 1.1;
    }

    if(minutes > 0){
        totalCost += currentHourPrice * (minutes/60);
    }

    totalCost *= vehicleMultipliers[vehicle];

    if(discount){
        totalCost *= 0.85;
    }

    let limitReached = false;

    if(totalCost > maxDaily){
        totalCost = maxDaily;
        limitReached = true;
    }

    totalCost = Math.round(totalCost);

    const percent = Math.min((totalCost / maxDaily) * 100, 100);
    progressBar.style.width = percent + "%";
    progressBar.classList.toggle("limit-reached", limitReached);

    const vehicleNames = {
        auto:"Személyautó",
        truck:"Teherautó",
        van:"Kisbusz"
    };

    result.innerHTML = `
        <div class="invoice" id="invoice">
            <h2>Parkolási számla</h2>
            <p><span>Zóna</span><span>${zone}</span></p>
            <p><span>Jármű</span><span>${vehicleNames[vehicle]}</span></p>
            <p><span>Fizetős idő</span><span>${hours} óra ${minutes} perc</span></p>
            ${discount ? `<p><span>Kedvezmény</span><span>-15%</span></p>` : ``}
            ${limitReached ? `<p style="color:#ff4d6d;">Maximális napi díj alkalmazva</p>` : ``}
            <p class="total"><span>Fizetendő</span><span>${totalCost} Ft</span></p>
            <button class="print-btn" onclick="printInvoice()">Számla nyomtatása</button>
        </div>
    `;
}

function printInvoice(){
    const invoiceContent = document.getElementById("invoice").innerHTML;
    const newWindow = window.open("", "_blank");

    newWindow.document.write(`
        <html>
        <head>
            <title>Számla</title>
            <style>
                body{font-family:Arial;padding:40px;}
                .invoice{max-width:400px;margin:auto;border:1px solid #000;padding:20px;}
                h2{text-align:center;}
                p{display:flex;justify-content:space-between;}
                .total{font-weight:bold;border-top:1px solid #000;padding-top:10px;}
                button{display:none;}
            </style>
        </head>
        <body>
            <div class="invoice">
                ${invoiceContent}
            </div>
        </body>
        </html>
    `);

    newWindow.document.close();
}

document.querySelectorAll("input, select").forEach(el=>{
    el.addEventListener("input", calculate);
});
