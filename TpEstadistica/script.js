const URL = 'https://apidemo.geoeducacion.com.ar/api/testing/encuesta/1';

fetch(URL)
    .then(function(respuesta) {
        return respuesta.json();
    })
    .then(function(datos) {
        var estudiantes = datos.data;
        var tbody = document.getElementById('cuerpoTabla');
        var sumarEdades = 0;

        // 1. Renderizar la tabla principal de población
        estudiantes.forEach(function(estudiante) {
            var fila = document.createElement('tr');
            fila.innerHTML =
                '<td>' + estudiante.nombre + '</td>' +
                '<td>' + estudiante.apellido + '</td>' +
                '<td>' + estudiante.Edad + '</td>' +
                '<td>' + estudiante.curso + '</td>' +
                '<td>' + estudiante.nivel + '</td>';

            tbody.appendChild(fila);
            sumarEdades += estudiante.Edad;
        });

        // Calcular y mostrar promedio de edad
        var promedioEdad = sumarEdades / estudiantes.length;
        document.getElementById('promedioEdad').innerHTML = 'Promedio de edad: ' + promedioEdad.toFixed(2);
        
        // Filtrar estudiantes solo del nivel secundario para la segunda tabla
        var estudiantesSecundario = estudiantes.filter(function(e) {
            return e.nivel.toLowerCase().includes('secundar'); 
        });

        // Generar las dos tablas estadísticas
        calcularYMostrarFrecuencias(estudiantes, 'nivel', 'tablaFrecuenciaNivel');
        calcularYMostrarFrecuencias(estudiantesSecundario, 'curso', 'tablaFrecuenciaCurso');

        //generar estadisticos
        calcularYMostrarEstadisticos(estudiantes);
    })
    .catch(function(error) {
        console.error('Error al consultar la API:', error);
    });


    function calcularYMostrarEstadisticos(lista) {
    //Extraemos solo las edades en un array de números
    var edades = lista.map(function(e) { return Number(e.Edad); });
    
    //Ordena las edades de menor a mayor para Mediana y Cuartiles
    edades.sort(function(a, b) { return a - b; });
    
    var N = edades.length;

    // Media (Promedio)
    var suma = edades.reduce(function(acc, val) { return acc + val; }, 0);
    var media = suma / N;

    // Función auxiliar para calcular percentiles/cuartiles
    function calcularPercentil(array, percentil) {
        var index = (percentil / 100) * (array.length - 1);
        var low = Math.floor(index);
        var high = Math.ceil(index);
        return array[low] + (array[high] - array[low]) * (index - low);
    }

    //Mediana y Cuartiles
    var mediana = calcularPercentil(edades, 50);
    var q1 = calcularPercentil(edades, 25);
    var q2 = calcularPercentil(edades, 50); // El Q2 es equivalente a la mediana

    //Máximo y Mínimo
    var minimo = edades[0];
    var maximo = edades[N - 1];

    //Desvío Estándar
    var sumaVarianzas = edades.reduce(function(acc, val) {
        return acc + Math.pow(val - media, 2);
    }, 0);
    var desvioEstandar = Math.sqrt(sumaVarianzas / N);

    //Inyectar los resultados en la tabla HTML
    var tbodyEstadisticos = document.getElementById('tablaEstadisticos');
    
    var estadisticosOpciones = [
        { nombre: 'Media (Promedio)', valor: media.toFixed(2) },
        { nombre: 'Mediana', valor: mediana.toFixed(1) },
        { nombre: 'Valor Máximo', valor: maximo },
        { nombre: 'Valor Mínimo', valor: minimo },
        { nombre: 'Primer Cuartil (Q1)', valor: q1.toFixed(1) },
        { nombre: 'Segundo Cuartil (Q2)', valor: q2.toFixed(1) },
        { nombre: 'Desvío Estándar', valor: desvioEstandar.toFixed(2) }
    ];

    estadisticosOpciones.forEach(function(item) {
        var fila = document.createElement('tr');
        fila.innerHTML = '<td>' + item.nombre + '</td><td>' + item.valor + '</td>';
        tbodyEstadisticos.appendChild(fila);
    });
}


function calcularYMostrarFrecuencias(lista, propiedad, idContenedor) {
    var totalRegistros = lista.length;
    var conteoAbsoluto = {};

    //Calcular Frecuencia Absoluta (Contar cuántas veces se repite cada valor)
    lista.forEach(function(item) {
        var valor = item[propiedad];
        if (conteoAbsoluto[valor]) {
            conteoAbsoluto[valor]++;
        } else {
            conteoAbsoluto[valor] = 1;
        }
    });

    var tbodyFrecuencia = document.getElementById(idContenedor);
    var acumulada = 0;

    //Calcular Frecuencias Acumuladas y Relativas, y añadir las filas al HTML
    for (var clave in conteoAbsoluto) {
        var absoluta = conteoAbsoluto[clave];
        acumulada += absoluta;
        var relativa = absoluta / totalRegistros;

        var fila = document.createElement('tr');
        fila.innerHTML = 
            '<td>' + clave + '</td>' +
            '<td>' + absoluta + '</td>' +
            '<td>' + acumulada + '</td>' +
            '<td>' + (relativa * 100).toFixed(1) + '%</td>'; // Formato porcentaje para mejor lectura
        
        tbodyFrecuencia.appendChild(fila);
    }

    //Fila final de Totales
    var filaTotal = document.createElement('tr');
    filaTotal.className = 'table-light fw-bold';
    filaTotal.innerHTML = 
        '<td><strong>Total</strong></td>' +
        '<td>' + totalRegistros + '</td>' +
        '<td>-</td>' +
        '<td>100%</td>';
    tbodyFrecuencia.appendChild(filaTotal);
}