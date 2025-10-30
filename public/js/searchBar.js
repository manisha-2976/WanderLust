const resultsBox = document.querySelector(".result-box");
const inputBox = document.getElementById("input-box");


inputBox.onkeyup = async function () {
    console.log("fronted jd connected");
    
    const res = await fetch("/api/listings");
    const allListings = await res.json();

    const availableKeywords = allListings.map(listing => listing.location);
    // console.log(availableKeywords);
    

    let result = [];
    let input = inputBox.value;
    if (input.length) {
        result = availableKeywords.filter((keyword) => {
            return keyword.toLowerCase().includes(input.toLowerCase());
        });
        // console.log(result);
    }

    if(result.length){
        resultsBox.style.display = "flex";
    }else{
        resultsBox.style.display = "none"
    }

    display(result);


    if(!result.length){
        resultsBox.innerHTML = '';
    }
}


function display(result) {
    const content = result.map((list) => {
        return `<li onclick = selectInput(this)> ${list} </li>`;
    });

    resultsBox.innerHTML = "<ul>" + content.join('') + "</ul>";

}

function selectInput(list){
    inputBox.value = list.innerHTML;
    // resultsBox.innerHTML = '';
    resultsBox.style.display = 'none';
}

