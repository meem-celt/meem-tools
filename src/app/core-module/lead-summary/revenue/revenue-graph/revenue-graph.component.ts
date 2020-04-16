import { Component, OnInit, AfterViewInit, Input, SimpleChanges, OnChanges, EventEmitter, Output } from '@angular/core';
import { isSameMonth, isSameYear } from 'date-fns';

declare let d3: any;

@Component({
  selector: 'app-revenue-graph',
  templateUrl: './revenue-graph.component.html',
  styleUrls: ['./revenue-graph.component.scss']
})
export class RevenueGraphComponent implements OnChanges {
  @Input() data: any;
  @Input() nextDate: Date | number;
  @Input() prevDate: Date | number;
  @Output() public action = new EventEmitter<{'action': string, 'date': Date | number} >();

  constructor() { }
  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
      this.drawChart(changes.data.currentValue, 'CR');
    }
  }

  drawChart(data, currenyFormat) {
    var monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const currentMonth = data.findIndex(function(d) { return isSameMonth(new Date(d.month), new Date()) && isSameMonth(new Date(d.month), new Date()) });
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
    currenyFormat = formattedData['currenyFormat'];
    data = formattedData['data'];
    maxForY = formattedData['maxValue'];

    maxForY = Math.ceil((maxForY - 2) / 2) * 2 + 2;
    if (maxForY === 0) {
      maxForY = 2;
    }
    const minYDigitLength = maxForY.toString().length > 1 ? maxForY.toString().length: 2;



    let tip = d3.tip()
      .attr('class', 'd3-tip')
      .offset([0, 40])
      .html(function (d) {
        if (!d.label.includes('empty')) {
          let html = '<div class="month t-10 w-color mt-1 mb-1">' + d.label + '</div>';
          html += '<div class="target t-10 cg-color mt-1 mb-1"> T: ' + d.target + currenyFormat + '</div>';
          html += '<div class="booked t-10 cg-color mt-1 mb-1"> B: ' + d.booked + currenyFormat + '</div>';
          html += '<div class="delivered t-10 cg-color mt-1 mb-1"> D: ' + d.delivered + currenyFormat + '</div>';
          return html;
        }
      });

    // maxForY += maxForY * 0.10;
    // console.log(maxTarget, maxBooked, maxDelivered, maxForY);

    const viewBox = "0 0 ".concat(width.toString(), " ").concat(height.toString(), " "); // view box rec size
    let svg = d3.select('.revenue-chart').append('svg').attr('height', height).attr('width', width).attr('id', 'chart').attr('preserveAspectRatio', 'xMidYMid meet').attr('viewBox', viewBox);

    let xScale = d3.scaleBand().domain(data, function (d) {
      return d.month;
    }).range([innerWidth, 0]).padding(0.6);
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
    const leftAxis = "".concat(paddingLeft.toString(), ",", paddingTop.toString());
    g.append("g").attr('transform', "translate(".concat(leftAxis, ")")).attr('class', 'y-axis t-10 pw-color').call(d3.axisLeft(yScale).ticks(5));//.append("text").text("value");

    // // create right y-axis
    // const rightAxis = "".concat((paddingLeft + innerWidth).toString(), ",", paddingTop.toString());
    // g.append("g").attr('transform', "translate(".concat(rightAxis, ")")).attr('class', 'y-axis y-axis--right').call(d3.axisRight(yScale).ticks(4, ",.0f").tickSize(0)).append("text");


    // add postfix currency format and scale line in each y - axis
    d3.select('.y-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      var str = el.getAttribute('transform');
      const strLength = str.length;
      const translateY = Number(str.substring(10, strLength - 1).split(',')[1]) + paddingTop; // add "CR" prefix to y-axis label
      const valYPoint = (parseInt(el.querySelector('text').innerHTML)).toLocaleString('en-US', {minimumIntegerDigits: minYDigitLength, useGrouping:false}); 
      el.querySelector('text').innerHTML = valYPoint + currenyFormat;
      el.querySelector('text').style.fill = '#e5e7ef';
      const d = "M5 ".concat("0 l", innerWidth.toString(), " 0");
      g.append('path').attr('class', 'scale-lines').attr('stroke-width', 1).attr('stroke-dasharray', "2,5").attr('stroke', '#383b52').attr('d', d).attr('transform', "translate(".concat(paddingLeft.toString(), ", ").concat(translateY.toString(), ")"));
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
        translateX += (innerWidth / data.length) / 1.6; 
        const trans = (translateX + 30).toString() + "," + paddingBottom.toString();
        g.append('rect').attr('class', 'scale-lines-x').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(trans, ")"));
      }
    });

    const transtop = paddingLeft.toString() + "," + (paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', innerWidth).attr('height', 1).attr('transform', "translate(".concat(transtop, ")"));

    const transBottom = paddingLeft.toString() + "," + (innerHeight + paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', innerWidth).attr('height', 1).attr('transform', "translate(".concat(transBottom, ")"));

    const transleft = paddingLeft.toString() + "," + paddingBottom.toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transleft, ")"));

    const transRight = (innerWidth + paddingLeft - 1).toString() + "," + paddingBottom.toString();
    g.append('rect').attr('class', 'scale-lines-right').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transRight, ")"));

    // d3.select('.y-axis--right').selectAll('.tick').nodes().forEach(element => {
    //   element.querySelector('text').innerHTML += currenyFormat;
    // });

    svg.call(tip);


    g.selectAll(".bar-bg").data(data).enter().append("rect").attr('fill', '#3a3e58').attr("class", 'bar-graph')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)")).attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        var max = d3.max([d.booked, d.target]);
        return paddingTop + yScale(max);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        var max = d3.max([d.booked, d.target]);
        return innerHeight - yScale(max);
      })
      .on('mouseover', function(d, i) {
        if (!d.label.includes('empty')) {
          tip.show(d, i)
        }
      })
      .on('mouseout', tip.hide);

    //booked bar
    g.selectAll(".bar").data(data).enter().append("rect").attr('class', 'bar')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr('fill', '#37defc').attr("rx", 0).attr("ry", 0).attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.delivered);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        return innerHeight - yScale(d.delivered);
      }).on('mouseover', function(d, i) {
        if (!d.label.includes('empty')) {
          tip.show(d, i)
        }
      })
      .on('mouseout', tip.hide);;

    // target marker
    g.selectAll(".target-marker").data(data).enter().append("rect").attr('class', 'target-marker')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr("rx", 0).attr("ry", 0).attr('fill', '#e9e9eb').attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.target);
      }).attr("width", xScale.bandwidth()).attr("height", function(d) {
        return d.target ? 2 : 0;
      })
      .on('mouseover', function(d, i) {
        if (!d.label.includes('empty')) {
          tip.show(d, i)
        }
      })
      .on('mouseout', tip.hide);

    // delivered marker
    g.selectAll(".booked-marker").data(data).enter().append("rect").attr('class', 'booked-marker')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr("rx", 0)
      .attr("ry", 0)
      .attr('fill', '#19d27e')
      .attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.booked);
      }).attr("width", xScale.bandwidth()).attr("height", function(d) {
        return d.booked ? 2 : 0;
      })
      .on('mouseover', function(d, i) {
        if (!d.label.includes('empty')) {
          tip.show(d, i)
        }
      })
      .on('mouseout', tip.hide);

    d3.selectAll('.domain, .tick line').nodes().forEach(element => {
      element.style.display = 'none';
    });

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

  actionPerformed(string, date) {
    this.action.emit({action: string, date: date});
  }
  

  nFormatter(num, digits, si=null) {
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
    
    return {'data': temp, 'currenyFormat': baseFormat['si'].symbol, 'maxValue': baseFormat['value']};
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
