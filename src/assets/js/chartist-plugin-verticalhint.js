(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    // AMD. Register as an anonymous module.
    define(["chartist"], function (Chartist) {
      return (root.returnExportsGlobal = factory(Chartist));
    });
  } else if (typeof exports === 'object') {
    // Node. Does not work with strict CommonJS, but
    // only CommonJS-like enviroments that support module.exports,
    // like Node.
    module.exports = factory(require("chartist"));
  } else {
    root['Chartist.plugins.verticalhint'] = factory(Chartist);
  }
}(this, function (Chartist) {

  /**
  * Chartist.js plugin to display a data label on top of the points in a line chart.
  *
  */
  /* global Chartist */
  (function (window, document, Chartist) {
    'use strict';

    var defaultOptions = {
      valuePrefix: '',
      valueSuffix: '',
      customSelector: '',
      verticalhintOffset: {
        x: 0,
        y: 0
      }
    };

    Chartist.plugins = Chartist.plugins || {};
    Chartist.plugins.verticalhint = function (options) {
      options = Chartist.extend({}, defaultOptions, options);

      return function verticalhint(chart) {
        if (options.customSelector) {
          var verticalhintSelector = options.customSelector;
        }
        else {
          var verticalhintSelector = 'ct-horizontal';
        }
        var $chart = chart.container;

        // this apply chartist default class ct-series-[alphabetical] based on index number
        var classes = [];
        for (var i = 0; i < 26; i++) {
          classes[i] = String.fromCharCode('a'.charCodeAt(0) + i);
        }

        // chart grid labels
        var horizontalLabels = chart.data.labels.map(function (x) { return x.toString(); });

        // custom labels for series, each line should have one
        var seriesLabel = options.seriesLabel;

        // series data
        var series = chart.data.series;

        var $verticalhint = $chart.querySelector('.chartist-verticalhint');
        if (!$verticalhint) {
          $verticalhint = document.createElement('div');
          $verticalhint.className = (!options.class) ? 'chartist-verticalhint' : 'chartist-verticalhint ' + options.class;
          $chart.appendChild($verticalhint);
        }
        var $verticalhintHighlight = $chart.querySelector('.chartist-verticalhint-highlight');
        if (!$verticalhintHighlight) {
          $verticalhintHighlight = document.createElement('div');
          $verticalhintHighlight.className = (!options.class) ? 'chartist-verticalhint-highlight' : 'chartist-verticalhint-highlight ' + options.class;
          $chart.appendChild($verticalhintHighlight);
          $verticalhintHighlight.style.height = '100px';
        }
        var height = $verticalhint.offsetHeight;
        var width = $verticalhint.offsetWidth;

        hide($verticalhint);
        hide($verticalhintHighlight);

        function on(event, selector, callback) {
          $chart.addEventListener(event, function (e) {
            if (!selector || hasClass(e.target, selector))
              callback(e);
          });
        }

        on('mouseover', verticalhintSelector, function (event) {
          var pointText = event.target.innerHTML;
          var $grid = chart.container.querySelector('.ct-grids');
          var index = horizontalLabels.indexOf(pointText);
          if (verticalhintSelector === 'programmatic') {
            index = horizontalLabels.indexOf(event.target.id);
          }

          if (index === -1) {
            return;
          }
          var verticalhintText = '';

          var verticalhintText = addContent(index);
          if (verticalhintText) {
            var wid, hei, position, padding;

            if (chart instanceof Chartist.Bar) {
              wid = event.target.offsetParent.attributes.width.value;
            }
            else {
              wid = 1;
            }
            hei = $grid.getBBox().height;
            position = setPosition(event, wid, hei + 5);

            $verticalhintHighlight.style.width = wid + 'px';
            $verticalhintHighlight.style.height = hei + 10 + 'px';

            if (verticalhintSelector === 'programmatic') {
              $verticalhintHighlight.style.top = position.y + 116 + 'px';
              $verticalhintHighlight.style.left = position.x + 21 + 'px';
            } else {
              $verticalhintHighlight.style.top = position.y + 49 + 'px';
              $verticalhintHighlight.style.left = position.x + 23 + 'px';
            }

            $verticalhint.innerHTML = verticalhintText;
            padding = 10;
            position = setPosition(event, width, height + 20);
            if (chart instanceof Chartist.Bar) {
              $verticalhint.style.left = position.x + wid / 2 + padding + 'px';
            }
            else {
              if (index * 2 >= horizontalLabels.length) {
                var rightOffset = 155;
                $verticalhint.style.left = (position.x + width / 2) - (padding + wid/2) - rightOffset + 'px';
              } else {
                $verticalhint.style.left = position.x + width / 2 + wid / 2 + padding + 16 + 'px';
              }
            }

            show($verticalhint);
            show($verticalhintHighlight);

            // Remember height and width to avoid wrong position in IE
            height = $verticalhint.offsetHeight;
            width = $verticalhint.offsetWidth;
          }
        });

        on('mouseout', verticalhintSelector, function () {
          hide($verticalhint);
          hide($verticalhintHighlight);
        });

        function addContent(idx) {

          if (typeof series !== 'undefined') {
            var seriesValue = [];
            seriesLabel = [];
            var actualData = [];
            if (series[0].constructor === Object) { // multidimensional
              for (var key in series) {
                var val = series[key];
                if (typeof val.data[idx] !== 'undefined') {
                  if (isNaN(val.data[idx]) === false) {
                    actualData.push({ 'data': Number((val.actualData[idx]).toFixed(2)), 'name': val.name });
                    seriesValue[key] = val.data[idx];
                  } else {
                    actualData.push({ 'data': null, 'name': val.name });
                    seriesValue[key] = null;
                  }
                } else {
                  actualData.push({ 'data': null, 'name': val.name });
                  seriesValue[key] = null;
                }
              }
              //  Sort values in such a way that null values always come in last
              seriesValue = seriesValue.sort(function (a, b) { return (a === null) - (b === null) || -(a > b) || +(a < b); });
              actualData = actualData.sort(function (a, b) { return (a.data === null) - (b.data === null) || -(a.data > b.data) || +(a.data < b.data); });
              actualData.forEach(function dataLoop(data, index) {
                seriesLabel.push(data.name);
              });
            }
            if (seriesValue.length > 0 && seriesValue.length === seriesLabel.length) {
              if (options.contentCallback && typeof options.contentCallback === 'function') {
                return options.contentCallback(seriesLabel, seriesValue, chart);
              }
              else {
                var content = '';
                content += '<span class="value-number">' + horizontalLabels[idx] + "</span>";
                for (var key in seriesLabel) {
                  var chartRef = document.getElementsByClassName(seriesLabel[key].toString().replace(/\s/g, '_'));
                  var strokeColor = '';
                  if (chartRef && chartRef[0] && chartRef[0].firstChild) {
                    var strokeColor = getComputedStyle(chartRef[0].firstChild).stroke;
                  }
                  content += '<div class="hint-item ct-series ct-series-' + classes[key] + '">';
                  if (strokeColor) {
                    content += '<svg style="width:15px;height:15px;stroke:' + strokeColor + '" class="ct-series-' + classes[key] + '"><line x1="5" y1="12" x2="20" y2="12" class="hint-ct-point"></line></svg>';
                  } else {
                    content += '<svg style="width:15px;height:15px;" class="ct-series-' + classes[key] + '"><line x1="5" y1="12" x2="20" y2="12" class="hint-ct-point"></line></svg>';
                  }
                  content += '<label class="ml-2" mt-1>' + seriesLabel[key] + ':  </label>';
                  content += '<span class="ml-1 mt-1"><span class="value-prefix">' + options.valuePrefix + '</span>';
                  if (seriesValue[key] !== null) {
                    content += '<span class="value-number">' + seriesValue[key] + '</span>';
                    content += '<span class="value-suffix">' + options.valueSuffix + '</span> </span>';
                  } else {
                    content += '<span class="value-number">No Data</span>';
                  }
                  content += '</div>';
                }
                return content;
              }
            }
          }
          return '';
        }

        function setPosition(event, width, height) {
          if (chart instanceof Chartist.Bar) {
            var offsetX = options.verticalhintOffset.x
          }
          else {
            var offsetX = - width / 2 + options.verticalhintOffset.x
          }
          var offsetY = - height + options.verticalhintOffset.y;
          var x = parseInt(event.target.offsetParent.attributes.x.value);
          var y = parseInt(event.target.offsetParent.attributes.y.value);

          return {
            x: x + offsetX,
            y: y + offsetY
          };
        }
      }
    };

    function show(element) {
      if (!hasClass(element, 'verticalhint-show')) {
        element.className = element.className + ' verticalhint-show' + ' text-nowrap';
      }
    }

    function hide(element) {
      var regex = new RegExp('verticalhint-show' + '\\s*', 'gi');
      element.className = element.className.replace(regex, '').trim();
    }

    function hasClass(element, className) {
      return (' ' + element.getAttribute('class') + ' ').indexOf(' ' + className + ' ') > -1;
    }

    function next(element, className) {
      do {
        element = element.nextSibling;
      } while (element && !hasClass(element, className));
      return element;
    }

    function text(element) {
      return element.innerText || element.textContent;
    }

  }(window, document, Chartist));

  return Chartist.plugins.verticalhint;

}));