import { Component, OnInit, OnChanges, Input, Output, SimpleChanges, EventEmitter, HostListener } from '@angular/core';
import { isSameMonth } from 'date-fns';

declare let d3: any;

@Component({
  selector: 'd3-revenue-graph',
  templateUrl: './d3-revenue-graph.component.html',
  styleUrls: ['./d3-revenue-graph.component.scss']
})
export class D3RevenueGraphComponent implements OnChanges {

  @Input() data: any;
  @Input() nextDate: Date | number;
  @Input() prevDate: Date | number;
  @Input() hightlight: boolean = false;
  @Output() public action = new EventEmitter<{ 'action': string, 'date': Date | number }>();

  constructor() { }
  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
      this.drawChart(changes.data.currentValue);
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.drawChart(this.data);
  }

  drawChart(data) {
    const currentMonth = data.findIndex(function (d) { return isSameMonth(new Date(d.month), new Date()) && isSameMonth(new Date(d.month), new Date()) });
    d3.select('#revenue_chart').selectAll("svg").remove();
    // data = data.reverse();
    const height = parseInt(d3.select("#revenue_chart").style("height"));
    const width = parseInt(d3.select("#revenue_chart").style("width"));
    // padding inside graph
    let paddingTop = 24, paddingRight = 0, paddingBottom = 24, paddingLeft = 40;
    // calc inner width and height
    const innerHeight = height - (paddingTop + paddingBottom);
    const innerWidth = width - (paddingLeft + paddingRight);


    const maxTarget = d3.max(data, function (d) {
      return d.target;
    });
    var maxBooked = d3.max(data, function (d) {
      return d.booked;
    });
    var maxDelivered = d3.max(data, function (d) {
      return d.delivered;
    });
    let maxForY = d3.max([maxTarget, maxBooked, maxDelivered]);

    const formattedData = this.formatNumber(maxForY, data);
    const currenyFormat = formattedData['currenyFormat'];
    data = formattedData['data'];
    maxForY = (formattedData['maxValue'] * 1.10).toFixed(2);

    // maxForY = (Math.ceil((maxForY - 2) / 2) * 2 + 2) ;
    if (maxForY === 0) {
      maxForY = 2;
    }
    const minYDigitLength = maxForY.toString().length > 1 ? maxForY.toString().length : 2;
    let widthPadding = 0.6;
    let translateXAxis = 1.7;
    let extraPadding = 20;
    if (innerWidth <= 400) {
      widthPadding = 0.5;
      translateXAxis = 1.4;
      extraPadding = 1;
    } else if (innerWidth >= 600) {
      widthPadding = 0.6;
      translateXAxis = 1.7;
    } else if(innerWidth >= 800) {
      widthPadding = 0.7;
      translateXAxis = 1.7;
    }
    console.log(innerWidth, widthPadding, translateXAxis);

    d3.select('#revenue_chart').append('div').attr('class', 'chart_tooltip');

    var tooltip = d3.select('.chart_tooltip');

    function createToolTip(d, i) {
      if (!d.label.includes('empty')) {
        let html = '<div class="month t-10 w-color mt-1 mb-1">' + d.label + '</div>';
        html += '<div class="target t-10 cg-color mt-1 mb-1"> T: ' + d.target + currenyFormat + '</div>';
        html += '<div class="booked t-10 cg-color mt-1 mb-1"> B: ' + d.booked + currenyFormat + '</div>';
        html += '<div class="delivered t-10 cg-color mt-1 mb-1"> D: ' + d.delivered + currenyFormat + '</div>';
        tooltip.style('opacity', 1).html(html);
      }
    }

    function tooltipOnMouseMove(d, i) {
      createToolTip(d, i);
      var coordinates = d3.mouse(this);
      var x = coordinates[0] + 40;
      var y = coordinates[1] - 30;
      tooltip.style("top", y + "px").style("left", x + "px");
    }

    function tooltipOnMouseLeave(d, i) {
      tooltip.style('opacity', '0');
    }

    function makeRect(x, y, width, height, radius) {
      return "M" + (x + radius) + "," + y + "h" + (width - 2 * radius) + "a" + radius + "," + radius + " 0 0 1 " + radius + "," + radius + "v" + (height - 2 * radius) + "v" + radius + "h" + -radius + "h" + (2 * radius - width) + "h" + -radius + "v" + -radius + "v" + (2 * radius - height) + "a" + radius + "," + radius + " 0 0 1 " + radius + "," + -radius + "z";
    }

    const viewBox = "0 0 ".concat(width.toString(), " ").concat(height.toString(), " "); // view box rec size
    let svg = d3.select('.revenue-chart').append('svg').attr('height', height).attr('width', width).attr('id', 'chart').attr('preserveAspectRatio', 'xMidYMid meet').attr('viewBox', viewBox);

    let xScale = d3.scaleBand().domain(data, function (d) {
      return d.month;
    }).range([innerWidth, 0]).padding(widthPadding);
    let yScale = d3.scaleLinear().domain([maxForY, 0]).range([0, innerHeight]);

    xScale.domain(data.map(function (d) {
      return d.label;
    }));

    var g = svg.append("g");

    // create bottom axis
    const bottomAxis = "".concat(paddingLeft.toString(), ",").concat((innerHeight + paddingTop + 10).toString());
    g.append('g').attr('transform', "translate(".concat(bottomAxis).concat(")")).attr('class', 'x-axis t-10 cg-color').call(d3.axisBottom(xScale).tickSize(0));

    // // create top border
    // const topAxis = "".concat(paddingLeft.toString(), ",", (paddingTop-10).toString());
    // g.append('g').attr('transform', "translate(".concat(topAxis, ")")).attr('class', 'x-axis x-axis--top').call(d3.axisTop(xScale).tickSize(0)); 

    // create left y-axis
    const leftAxis = "".concat((paddingLeft+extraPadding).toString(), ",", paddingTop.toString());
    g.append("g").attr('transform', "translate(".concat(leftAxis, ")")).attr('class', 'y-axis t-10 pw-color').call(d3.axisLeft(yScale).ticks(5));//.append("text").text("value");

    // // create right y-axis
    // const rightAxis = "".concat((paddingLeft + innerWidth).toString(), ",", paddingTop.toString());
    // g.append("g").attr('transform', "translate(".concat(rightAxis, ")")).attr('class', 'y-axis y-axis--right').call(d3.axisRight(yScale).ticks(4, ",.0f").tickSize(0)).append("text");


    // add postfix currency format and scale line in each y - axis
    d3.select('.y-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      var str = el.getAttribute('transform');
      const strLength = str.length;
      const translateY = Number(str.substring(10, strLength - 1).split(',')[1]) + paddingTop; // add "CR" prefix to y-axis label
      const valYPoint = (parseInt(el.querySelector('text').innerHTML)).toLocaleString('en-US', { minimumIntegerDigits: minYDigitLength, useGrouping: false });
      el.querySelector('text').innerHTML = valYPoint + currenyFormat;
      el.querySelector('text').style.fill = '#e5e7ef';
      const d = "M5 ".concat("0 l", (innerWidth - 40).toString(), " 0");
      g.append('path').attr('class', 'scale-lines').attr('stroke-width', 1).attr('stroke-dasharray', "2,5").attr('stroke', '#383b52').attr('d', d).attr('transform', "translate(".concat((paddingLeft + 20).toString(), ", ").concat((translateY).toString(), ")"));
    });

    d3.select('.x-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      var innerHTML = el.querySelector('text').innerHTML;
      if (innerHTML.includes('empty')) {
        el.querySelector('text').innerHTML = '';
      } else {
        if (innerHTML.length > 10) {
          el.querySelector('text').innerHTML = innerHTML.split(/[\s.]+/)[0];
        }
      }
      if (index !== 0) {
        var str = el.getAttribute('transform');
        let translateX = Number(str.substring(10, str.length - 1).split(',')[0]);
        translateX += (innerWidth / data.length) / translateXAxis;
        const trans = (translateX + 30).toString() + "," + paddingBottom.toString();
        g.append('rect').attr('class', 'scale-lines-x').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(trans, ")"));
      }
    });

    const transtop = (paddingLeft + extraPadding).toString() + "," + (paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', innerWidth - (extraPadding*2)).attr('height', 1).attr('transform', "translate(".concat(transtop, ")"));

    const transBottom = (paddingLeft + extraPadding).toString() + "," + (innerHeight + paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', innerWidth - (extraPadding*2)).attr('height', 1).attr('transform', "translate(".concat(transBottom, ")"));

    const transleft = (paddingLeft + extraPadding).toString() + "," + paddingBottom.toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transleft, ")"));

    const transRight = (innerWidth + paddingLeft - extraPadding).toString() + "," + paddingBottom.toString();
    g.append('rect').attr('class', 'scale-lines-right').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transRight, ")"));


    //background - bar
    g.selectAll(".bar-graph").data(data).enter().append("path").attr('class', 'bar-graph').attr("d", function (d, i) {
      var max = d3.max([d.booked, d.target, d.delivered]);
      var x = xScale(d.label) + paddingLeft;
      var y = yScale(max) + paddingTop;
      var width = (xScale(d.label) + xScale.bandwidth() + paddingLeft) - x;
      var height = innerHeight - yScale(max);
      return makeRect(x, y, width, height, 2);
    })
      .attr("fill", "#3a3e58")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    //deliverd
    g.selectAll(".bar").data(data).enter().append("path").attr('class', 'bar').attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft;
      var y = yScale(d.delivered) + paddingTop;
      var width = (xScale(d.label) + xScale.bandwidth() + paddingLeft) - x;
      var height = innerHeight - yScale(d.delivered);
      return makeRect(x, y, width, height, 2);
    })
      .attr("fill", "#37defc")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    // target marker
    g.selectAll(".target-marker").data(data).enter().append("path").attr('class', 'target-marker').attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft;
      var y = yScale(d.target) + paddingTop;
      var width = (xScale(d.label) + xScale.bandwidth() + paddingLeft) - x;
      var height = d.target ? 2 : 0;
      return makeRect(x, y, width, height, 2);
    })
      .attr("fill", "#e9e9eb")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    // delivered marker
    g.selectAll(".booked-marker").data(data).enter().append("path").attr('class', 'booked-marker').attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft;
      var y = yScale(d.booked) + paddingTop;
      var width = (xScale(d.label) + xScale.bandwidth() + paddingLeft) - x;
      var height = d.booked ? 2 : 0;
      return makeRect(x, y, width, height, 2);
    })
      .attr("fill", "#19d27e")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    d3.selectAll('.domain, .tick line').nodes().forEach(element => {
      element.style.display = 'none';
    });

    if (!this.hightlight) {
      D3Common.onEnter(currentMonth);
      d3.selectAll('.booked-marker').on('mouseenter', function (d, index) {
        D3Common.onEnter(index);
      }).on('mouseleave', function (d, index) {
        D3Common.mouseLeave(index);
        D3Common.onEnter(currentMonth);
      });

      d3.selectAll('.bar').on('mouseenter', function (d, index) {
        D3Common.onEnter(index);
      }).on('mouseleave', function (d, index) {
        D3Common.mouseLeave(index);
        D3Common.onEnter(currentMonth);
      });

      d3.selectAll('.bar-bg').on('mouseenter', function (d, index) {
        D3Common.onEnter(index);
      }).on('mouseleave', function (d, index) {
        D3Common.mouseLeave(index);
        D3Common.onEnter(currentMonth);
      });

      d3.selectAll('.target-marker').on('mouseenter', function (d, index) {
        D3Common.onEnter(index);
      }).on('mouseleave', function (d, index) {
        D3Common.mouseLeave(index);
        D3Common.onEnter(currentMonth);
      });

      d3.selectAll('.bar-graph').on('mouseenter', function (d, index) {
        D3Common.onEnter(index);
      }).on('mouseleave', function (d, index) {
        D3Common.mouseLeave(index);
        D3Common.onEnter(currentMonth);
      });
    }
  }

  actionPerformed(string, date) {
    this.action.emit({ action: string, date: date });
  }




  nFormatter(num, digits, si = null) {
    let rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
    if (si === null) {
      si = [
        { value: 1, symbol: "" },
        { value: 1E3, symbol: "k" },
        { value: 1E6, symbol: "M" },
        { value: 1E9, symbol: "G" },
        { value: 1E12, symbol: "T" },
        { value: 1E15, symbol: "P" },
        { value: 1E18, symbol: "E" }
      ];
      let i;
      for (i = si.length - 1; i > 0; i--) {
        if (num >= si[i].value) {
          break;
        }
      }
      return {
        'si': si[i],
        'value': (num / si[i].value).toFixed(digits).replace(rx, "$1"),
        'symbol': si[i].symbol
      }
      // return (num / si[i].value).toFixed(digits).replace(rx, "$1") + si[i].symbol;
    } else {
      return (num / si.value).toFixed(digits).replace(rx, "$1");
    }
  }

  formatNumber(maxVal, data, digits = 2) {
    let baseFormat = this.nFormatter(maxVal, digits);
    let temp = [];
    data.forEach(d => {
      let t = {};
      t['label'] = d['label'];
      t['target'] = this.nFormatter(d['target'], digits, baseFormat['si']);
      t['booked'] = this.nFormatter(d['booked'], digits, baseFormat['si']);
      t['delivered'] = this.nFormatter(d['delivered'], digits, baseFormat['si']);
      temp.push(t)
    });

    return { 'data': temp, 'currenyFormat': baseFormat['si'].symbol, 'maxValue': baseFormat['value'] };
  }

}

export class D3Common {
  static onEnter(index) {
    d3.selectAll('.tick').nodes().forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 1;
        el.style.fontWeight = 'normal';
        el.style.color = 'white';
      } else {
        el.style.opacity = 1;
        el.style.fontWeight = 'normal';
        el.style.color = '#6c7499';
      }
    });

    d3.selectAll('.bar-graph').nodes().forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 1;
      } else {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.bar')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 1;
      } else {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.booked-marker')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 1;
      } else {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.target-marker')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 1;
      } else {
        el.style.opacity = 0.1;
      }
    });
  }

  static mouseLeave(index) {
    d3.selectAll('.x-axis .tick')._groups[0].forEach(function (el, i) {
      el.style.opacity = 1;
      el.style.fontWeight = 'normal';
      el.style.color = '#6c7499';
    });

    d3.selectAll('.bar-graph')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.bar')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.booked-marker')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 0.1;
      }
    });

    d3.selectAll('.target-marker')._groups[0].forEach(function (el, i) {
      if (i === index) {
        el.style.opacity = 0.1;
      }
    });
  }
}