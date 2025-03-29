function sumatorioSigma() {
    const num1 = parseInt(document.getElementById("number1").value);

    if (isNaN(num1)) {
        alert("Debe ingresar un valor numérico.");
        return;
    }

    let sum = 0;

    for (let n = 0; n <= num1; n++) {
        sum += 3 * n;
    }

    $('#res1').html(`<h2>Sumatorio: ${sum}</h2>`);
}

function productorioPi() {
    const num2 = parseInt(document.getElementById("number2").value);

    if (isNaN(num2)) {
        alert("Debe ingresar un valor numérico.");
        return;
    }

    let prod = 1;

    for (let n = 1; n <= num2; n++) {
        prod *= 2 * n;
    }

    $('#res2').html(`<h2>Productorio: ${prod}</h2>`);
}


function sucesionDeFibonacci() {

    const num3 = document.getElementById("number3").value

    if (!num3) {
        alert("Debe ingresar un valor.");
        return false
    }

    else {

        function fib(n) {

            if (n < 2) {
                return n;
            }

            return fib(n - 1) + fib(n - 2);
        }

        $('#res3').html(`<h2 style='color: #064A86;'>La posición ${num3} se trata del número ${fib(num3)} de la sucesión.</h2>`)
    }
};

if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
    var inputs = document.querySelectorAll('input[type="number"]');
    for (var i = inputs.length; i--;)
        inputs[i].setAttribute('pattern', '\\d*');
}
