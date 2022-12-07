import { Component, OnChanges, Input, Output, SimpleChanges, EventEmitter, HostListener } from '@angular/core';
import { isSameMonth } from 'date-fns/esm';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';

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

  currencyFormat: string;
  isAllDataEmpty: boolean = false;

  constructor(private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
      // this.isAllDataEmpty = false;
      this.data = changes.data.currentValue;
      d3.select('#revenue_chart').selectAll("svg").remove();
    }
    if(changes.hightlight && changes.hightlight.currentValue !== undefined) {
      this.hightlight = changes.hightlight.currentValue;
    }
    this.checkIsEmptyCurrentMonth(this.data);
    setTimeout(() => {
      this.drawChart(this.data);
    }, 200);
  }

  checkIsEmptyCurrentMonth(data) {
    this.isAllDataEmpty = false;
    if (this.hightlight) {
      const filteredEmpty = data.filter(el => el.isEmpty === true);
      if (data.length === filteredEmpty.length) {
        this.isAllDataEmpty = true;
      }
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.drawChart(this.data);
  }

  drawChart(data) {
    if (this.isAllDataEmpty && this.hightlight) {
      return;
    }
    const currentMonth = data.findIndex(function (d) { return isSameMonth(new Date(d.month), new Date()) && isSameMonth(new Date(d.month), new Date()) });
    d3.select('#revenue_chart').selectAll("svg").remove();
    // data = data.reverse();
    const height = parseInt(d3.select("#revenue_chart").style("height"));
    const width = parseInt(d3.select("#revenue_chart").style("width"));
    // padding inside graph
    let paddingTop = 10, paddingRight = 0, paddingBottom = 20, paddingLeft = 50;
    // calc inner width and height
    let innerHeight = height - (paddingBottom + paddingTop);
    let innerWidth = width - (paddingRight + paddingLeft);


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
    let ticksCount = 5;
    maxForY = Math.ceil(maxForY);
    if (maxForY == 0.00 || maxForY < 5) {
      if (maxForY == 0.00 || maxForY == 0) {
        maxForY = 2;
      }
      // maxForY = 5;
      ticksCount = Math.round(maxForY);
    }
    const minYDigitLength = maxForY.toString().length > 1 ? maxForY.toString().split('.')[0].length : 2;

    d3.select('#revenue_chart').append('div').attr('class', 'chart_tooltip');

    var tooltip = d3.select('.chart_tooltip');

    function createToolTip(d, i) {
      if (!d.label.includes('empty')) {
        let html = '<div class="month t-10 w-color mt-1 mb-1 text-break">' + d.label + '</div>';
        html += '<div class="d-flex align-items-center"><div class="indicator target"></div>  <div class="t-10 cg-color mt-1 mb-1"> T: ' + d.target + " " + currenyFormat + '</div></div>';
        html += '<div class="d-flex align-items-center"><div class="indicator booked"></div>  <div class="t-10 cg-color mt-1 mb-1"> B: ' + d.booked + " " + currenyFormat + '</div></div>';
        html += '<div class="d-flex align-items-center"><div class="indicator delivered"></div>  <div class="t-10 cg-color mt-1 mb-1"> D: ' + d.delivered + " " + currenyFormat + '</div></div>';
        tooltip.html(html);
      }
    }

    function tooltipOnMouseMove(d, i) {
      createToolTip(d, i);
      var coordinates = d3.mouse(this);
      var x = coordinates[0] + 40;
      var y = coordinates[1] - 30;
      if (!d.label.includes('empty')) {
        tooltip.style('opacity', 1).style("top", y + "px").style("left", x + "px");
      }
    }

    function tooltipOnMouseLeave(d, i) {
      tooltip.style('opacity', 0);
    }

    function rounded_rect(x, y, w, h, r, tl, tr, bl, br, right, left) {
      var retval;
      retval  = "M" + (x + r) + "," + y;
      retval += "h" + (w - 2*r);
      if (tr) { retval += "a" + r + "," + r + " 0 0 1 " + r + "," + r; }
      else { retval += "h" + r; retval += "v" + r; }
      retval += "v" + (h - 2*r);
      if (br) { retval += "a" + r + "," + r + " 0 0 1 " + -r + "," + r; }
      else { retval += "v" + r; retval += "h" + -r; }
      retval += "h" + (2*r - w);
      if (bl) { retval += "a" + r + "," + r + " 0 0 1 " + -r + "," + -r; }
      else { retval += "h" + -r; retval += "v" + -r; }
      retval += "v" + (2*r - h);
      if (tl) { retval += "a" + r + "," + r + " 0 0 1 " + r + "," + -r; }
      else { retval += "v" + -r; retval += "h" + r; }
      retval += "z";
      let tri = "";
      let p = 0;
      if (h != 0) {
        p = 6;
      }
      if (right) {
        tri = "M";
        tri += (x).toString() + " " + (y + (p/3)).toString() + " ";
        tri += (x-p).toString() + "," + (y + p).toString() + " ";
        tri += (x-p).toString() + "," + (y - (p/2)).toString() + " ";
        tri += "z";
      } 
      if (left) {
        tri = "M";
        tri += (x + w).toString() + " " + (y + (p/3)).toString() + " ";
        tri += (x + w + p).toString() + "," + (y+p).toString() + " ";
        tri += (x + w + p).toString() + "," + (y - (p/2)).toString() + " ";
        tri += "z";
      }
      
      return retval + tri;
    }

    const viewBox = "0 0 ".concat(width.toString(), " ").concat(height.toString(), " "); // view box rec size
    let svg = d3.select('.revenue-chart').append('svg').attr('height', height).attr('width', width).attr('id', 'chart').attr('preserveAspectRatio', 'xMidYMid meet').attr('viewBox', viewBox);

    let xScale = d3.scaleBand().domain(data, function (d) {
      return d.month;
    }).range([innerWidth, 0])//.padding(0.5);
    let yScale = d3.scaleLinear().domain([maxForY, 0]).range([0, innerHeight]);

    xScale.domain(data.map(function (d) {
      return d.label;
    }));

    var g = svg.append("g");

    const transtop = paddingLeft.toString() + ", "  + (paddingTop).toString();;
    g.append('rect').attr('class', 'scale-lines-top').attr('fill', '#383b52').attr('width', innerWidth).attr('height', 1).attr('transform', "translate(".concat(transtop, ")"));


    const transleft = (paddingLeft) .toString() + ","  + (paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-left').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transleft, ")"));

    const transRight = (innerWidth + (paddingLeft) - 1).toString() + ","  + (paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-right').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(transRight, ")"));


    
    
    // a-axis
    const bottomAxis = "".concat(paddingLeft.toString(), ",").concat((innerHeight + paddingTop).toString());
    g.append('g')
        .attr('transform', "translate(".concat(bottomAxis).concat(")"))
        .attr('class', 'x-axis t-10 cg-color')
        .call(d3.axisBottom(xScale).tickSize(0));

    d3.select('.x-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      el.querySelector('text').setAttribute("y", 10)
      var innerHTML = el.querySelector('text').innerHTML;
      if (innerHTML.includes('empty')) {
        el.querySelector('text').innerHTML = '';
      } else {
        if (innerHTML.length > 10) {
          el.querySelector('text').innerHTML = innerHTML.split(/[\s.]+/)[0];
          if (innerHTML.split(/[\s.]+/)[0].length > 0) {
            el.querySelector('text').innerHTML = innerHTML.split(/[\s.]+/)[0].substring(0, 7);
          }
        }
      }
      let translateX = ((innerWidth/data.length) * index) + paddingLeft;
      const trans = (translateX).toString() + "," + (paddingTop).toString();
      g.append('rect').attr('class', 'scale-lines-x').attr('fill', '#383b52').attr('width', 1).attr('height', innerHeight).attr('transform', "translate(".concat(trans, ")"));
    });
    
    // y-axis
    const leftAxis = "".concat(paddingLeft.toString(), ",", paddingTop.toString());
    g.append("g").attr('transform', "translate(".concat(leftAxis, ")")).attr('class', 'y-axis t-10 pw-color').call(d3.axisLeft(yScale).ticks(ticksCount));
    
    d3.select('.y-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      var str = el.getAttribute('transform');
      const strLength = str.length;
      const translateY = Number(str.substring(10, strLength - 1).split(',')[1]) + paddingTop; // add "CR" prefix to y-axis label
      if (parseInt(el.querySelector('text').innerHTML) !== 0) {
        // const valYPoint = (parseInt(el.querySelector('text').innerHTML)).toLocaleString('en-US', { minimumIntegerDigits: minYDigitLength, useGrouping: false });
        el.querySelector('text').innerHTML = el.querySelector('text').innerHTML + " " + currenyFormat;
        el.querySelector('text').style.fill = '#e5e7ef';
      } else {
          el.querySelector('text').innerHTML = "";
      }
      const d = "M5 ".concat("0 l", (innerWidth).toString(), " 0");
      g.append('path').attr('class', 'scale-lines').attr('stroke-width', 1).attr('stroke-dasharray', "1, 3").attr('stroke', '#383b52').attr('d', d).attr('transform', "translate(".concat((paddingLeft).toString(), ", ").concat((translateY).toString(), ")"));
    });

    var barWidthPercentage = 0.40; // 1- 100% / 0.50 - 50% / 1 being max
    if (barWidthPercentage > 1) {
      barWidthPercentage = 1;
    }
    var barSpace = (innerWidth/data.length);
    var barWidth = (barSpace * barWidthPercentage); // calculate bar width based on inner width
    var startXTrans = (barSpace - barWidth) / 2;
    if (barWidth < 30) {
      barWidth = (barSpace - 20) > 30 ? 30 : barSpace - 20;
      startXTrans = (barSpace - barWidth) / 2;
    }

    // svg.append("svg:defs").append("svg:marker")
    //   .attr("id", "right-triangle")
    //   .attr("refX", 10)
    //   .attr("refY", 1)
    //   .attr("markerWidth", 40)
    //   .attr("markerHeight", 20)
    //   .append("path")
    //   .attr("d", "M 6 3 0 6 0 0 0 0")
    //   .style("fill", "#19d27e");

    // svg.append("svg:defs").append("svg:marker")
    //   .attr("id", "left-triangle")
    //   // .attr("refX", -32)
    //   // .attr("refY", 1)
    //   .attr("markerWidth", 40)
    //   .attr("markerHeight", 20)
    //   .append("path")
    //   .attr("d", "M 0 3 6 6 6 0 6 0")
    //   .style("fill", "#e9e9eb");


    //background - bar
    g.selectAll(".temp-graph").data(data).enter().append("path").attr('class', 'temp-graph').attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft;
      var width = innerWidth / data.length;
      var y = paddingTop;
      var height = innerHeight;
      
      return rounded_rect(x, y, width, height, 2, true, true, false, false, false, false);
    })
      .attr("fill-opacity", "0")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    //background - bar
    g.selectAll(".bar-graph").data(data).enter().append("path").attr('class', 'bar-graph').attr("d", function (d, i) {
      var max = d3.max([d.booked, d.target, d.delivered]);
      var x = xScale(d.label) + paddingLeft + startXTrans;
      var y = yScale(max) + (paddingTop);
      var height = innerHeight - yScale(max);
      if (height == 0) {
        height = 2;
        y = (innerHeight+paddingTop) - 2;
      }
      return rounded_rect(x, y, barWidth, height, 2, true, true, false, false, false, false);
    })
      .attr("fill", "#3a3e58")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);


    //deliverd
    g.selectAll(".bar").data(data).enter().append("path").attr('class', 'bar').attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft + startXTrans;
      var y = yScale(d.delivered)  + (paddingTop);
      var height = innerHeight - yScale(d.delivered);
      if (height == 0) {
        height = 2;
        y = (innerHeight+paddingTop) - 2;
      }
      return rounded_rect(x, y, barWidth, height, 2, true, true, false, false, false, false);
    })
      .attr("fill", "#37defc")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    var grad = svg.append("defs")
      .append("linearGradient").attr("id", "grad")
      .attr("x1", "0%").attr("x2", "100%").attr("y1", "0%").attr("y2", "0%");

    grad.append("stop").attr("offset", "50%").style("stop-color", "#e9e9eb");
    grad.append("stop").attr("offset", "50%").style("stop-color", "#19d27e");

    // target marker
    g.selectAll(".target-marker").data(data).enter().append("path").attr('class', 'target-marker')
    // .attr("marker-end", function(d, i) {
    //   if (d.target > 0) {
    //     return "url(#left-triangle)";
    //   }
    // })
    .attr("d", function (d, i) {
      var x = xScale(d.label) + paddingLeft + startXTrans;
      var y = yScale(d.target) + (paddingTop);
      var height = d.target > 0 ? 5 : 0;
      return rounded_rect(x - 0.5, y, barWidth + 1, height, 2, false, false, false, false, false, true);
    })
      .attr("fill", function(d, i) {
        if (d.target == d.booked) {
          return "url(#grad)"
        } else {
          return "#e9e9eb" 
        }
      })
      .attr("stroke", "#2E3146")
      .attr("stroke-width", "1px")
      .attr("stroke-linejoin", "round")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    // booked marker
    g.selectAll(".booked-marker").data(data).enter().append("path").attr('class', 'booked-marker')
      .attr("d", function (d, i) {
        var x = xScale(d.label) + paddingLeft + startXTrans;
        var y = yScale(d.booked)  + (paddingTop);
        var height = d.booked > 0 ? 5 : 0;
        return rounded_rect(x - 0.5, y, barWidth + 1, height, 2, false, false, false, false, true, false);
      })
      .attr("fill", function(d, i) {
        if (d.target == d.booked) {
          return "url(#grad)"
        } else {
          return "#19d27e" 
        }
      })
      // .attr("marker-end", function(d, i) {
      //   if (d.booked > 0) {
      //     return "url(#right-triangle)";
      //   }
      // })
      .attr("stroke", "#2E3146")
      .attr("stroke-width", "1px")
      .attr("stroke-linejoin", "round")
      .attr("transform", "translate(0, 0)")
      .on('mousemove', tooltipOnMouseMove)
      .on('mouseout', tooltipOnMouseLeave);

    const transBottom = paddingLeft.toString() + "," + (innerHeight + paddingTop).toString();
    g.append('rect').attr('class', 'scale-lines-bottom').attr('fill', '#383b52').attr('width', innerWidth).attr('height', 1).attr('transform', "translate(".concat(transBottom, ")"));
      
    const bottom = (paddingLeft).toString() + "," + (innerHeight + paddingTop + 1).toString();
    g.append('rect').attr('class', 'scale-lines-bottom').attr('fill', '#2E3146').attr('width', innerWidth).attr('height', 4).attr('transform', "translate(".concat(bottom, ")"));
    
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
      d3.selectAll('.temp-graph').on('mouseenter', function (d, index) {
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

  formatNumber(maxVal, data, digits = 2) {
    let baseFormat = NumberFormat.nFormatter(maxVal, digits, this.currencyFormat);
    let temp = [];
    data.forEach(d => {
      let t = {};
      t['label'] = d['label'];
      t['target'] = NumberFormat.nFormatter(d['target'], digits, this.currencyFormat, baseFormat['si']);
      t['booked'] = NumberFormat.nFormatter(d['booked'], digits, this.currencyFormat, baseFormat['si']);
      t['delivered'] = NumberFormat.nFormatter(d['delivered'], digits, this.currencyFormat, baseFormat['si']);
      temp.push(t)
    });
    return { 'data': temp, 'currenyFormat': baseFormat['si'].symbol, 'maxValue': baseFormat['value'] };
  }
}

class D3Common {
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