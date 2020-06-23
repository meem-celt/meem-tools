import { Injectable } from '@angular/core';
import { addMonths, subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth } from 'date-fns';
declare let d3: any;
@Injectable({
  providedIn: 'root'
})
export class RevenueGraphService {
  expand = false;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);;

  constructor() { }
  drawChart(data, currenyFormat,isExpand) {
    this.expand = isExpand;
    let indexOfMonth;
    var monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
     ];
     if(data.length == 0) {
      this.finalDataToGraph(data).forEach(res => {
        let month = res.month.toString().split(" ");
        let monthIndex = monthNames.map((d,index) => {
          let monthNumber;
          if(d.slice(0,3) === (month[1])){
            indexOfMonth = index; 
             if(!(index+1).toString().includes('0')){
               let month = (index+1).toString();
               monthNumber = '0'.concat(month);
             }else {
              monthNumber = index+1;
             }
             return monthNumber;
          }
        });
        let monthly = month[3].concat('-'+month[2] + '-' + monthIndex[indexOfMonth]);
        delete res['month'];
        res['monthly'] = monthly;
        data.push(res);
      });
    }
    
    data.forEach(d => {
      let month;
      if ((d.monthly.split('-')[1]).includes('0') && d.monthly.split('-')[1] !== '10') {
        month = (d.monthly.split('-')[1]).slice(1);
      } else {
        month = d.monthly.split('-')[1];
      }
    });

    const currentMonth = data.findIndex(function (d) {
      let month;
      if (d.monthly.includes('0')) {
        month = (d.monthly.split('-')[1]).slice(1);
      } else {
        month = d.monthly;
      }
      return parseInt(month) === new Date().getMonth() + 1;
    });

    d3.select('#revenue_chart').selectAll("svg").remove();
    // data = data.reverse();
    const height = parseInt(d3.select("#revenue_chart").style("height"));
    const width = parseInt(d3.select("#revenue_chart").style("width"));
    // padding inside graph
    let paddingTop = 24, paddingRight = 0, paddingBottom = 24, paddingLeft = 40;
    // calc inner width and height
    const innerHeight = height - (paddingTop + paddingBottom);
    const innerWidth = width - (paddingLeft + paddingRight);
    let tip = d3.tip()
      .attr('class', 'd3-tip')
      .offset([0, 40])
      .html(function (d) {
        let html = '<div class="month t-10 w-color mt-1 mb-1">' + d.monthly + '</div>';
        html += '<div class="target t-10 cg-color mt-1 mb-1"> T: ' + d.target__sum + currenyFormat + '</div>';
        html += '<div class="booked t-10 cg-color mt-1 mb-1"> B: ' + d.bookedRevenue__sum + currenyFormat + '</div>';
        html += '<div class="delivered t-10 cg-color mt-1 mb-1"> D: ' + d.deliveredRevenue__sum + currenyFormat + '</div>';
        return html;
      });
    var maxTarget = d3.max(data, function (d) {
      return d.target__sum;
    });
    var maxBooked = d3.max(data, function (d) {
      return d.bookedRevenue__sum;
    });
    var maxDelivered = d3.max(data, function (d) {
      return d.deliveredRevenue__sum;
    });

    if(maxTarget === 0 && maxBooked === 0 && maxDelivered === 0) {
      maxTarget = maxDelivered = maxDelivered = 100;
    }

    let maxForY = d3.max([maxTarget, maxBooked, maxDelivered]);
    if (maxForY > 90) {
      maxForY = Math.ceil(maxForY / 100) * 100;
    } else {
      maxForY = Math.ceil((maxForY - 20) / 20) * 20 + 20;
    }

    // maxForY += maxForY * 0.10;
    // console.log(maxTarget, maxBooked, maxDelivered, maxForY);

    const viewBox = "0 0 ".concat(width.toString(), " ").concat(height.toString(), " "); // view box rec size
    let svg = d3.select('.revenue-chart').append('svg').attr('height', height).attr('width', width).attr('id', 'chart').attr('preserveAspectRatio', 'xMidYMid meet').attr('viewBox', viewBox);

    let xScale = d3.scaleBand().domain(data, function (d) {
      return d.label;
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
      el.querySelector('text').innerHTML += currenyFormat;
      el.querySelector('text').style.fill = '#e5e7ef';
      const d = "M5 ".concat("0 l", innerWidth.toString(), " 0");
      g.append('path').attr('class', 'scale-lines').attr('stroke-width', 1).attr('stroke-dasharray', "2,5").attr('stroke', '#383b52').attr('d', d).attr('transform', "translate(".concat(paddingLeft.toString(), ", ").concat(translateY.toString(), ")"));
    });

    d3.select('.x-axis').selectAll('.tick').nodes().forEach(function (el, index) {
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
        var max = d3.max([d.bookedRevenue__sum, d.target__sum]);
        return paddingTop + yScale(max);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        var max = d3.max([d.bookedRevenue__sum, d.target__sum]);
        return innerHeight - yScale(max);
      })
      .on('mouseover', tip.show)
      .on('mouseout', tip.hide);

    //booked bar
    g.selectAll(".bar").data(data).enter().append("rect").attr('class', 'bar')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr('fill', '#37defc').attr("rx", 0).attr("ry", 0).attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.deliveredRevenue__sum);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        return innerHeight - yScale(d.deliveredRevenue__sum);
      }).on('mouseover', tip.show)
      .on('mouseout', tip.hide);;

    // target marker
    g.selectAll(".target-marker").data(data).enter().append("rect").attr('class', 'target-marker')
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr("rx", 0).attr("ry", 0).attr('fill', '#e9e9eb').attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.target__sum);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        return d.target__sum ? 2 : 0;
      })
      .on('mouseover', tip.show)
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
        return paddingTop + yScale(d.bookedRevenue__sum);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        return d.bookedRevenue__sum ? 2 : 0;
      })
      .on('mouseover', tip.show)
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

  finalDataToGraph(data) {
    let temp = []
    const btwDate = this.getOverallDates(this.currentMidDate);
    const monthsBtw = eachMonthOfInterval({ 'start': new Date(btwDate['start_date']), 'end': new Date(btwDate['end_date']) });
    for (let index in monthsBtw) {
      const val = data.findIndex(el => isSameMonth(new Date(monthsBtw[index]), new Date(el.month)) && isSameYear(new Date(monthsBtw[index]), new Date(el.month)));
      const element = val !== -1 ? data[val] : null;
      const date = new Date(monthsBtw[index]);
      const t = {
        month: date,
        label: format(date, "MMM '''").concat(format(date, 'yy')),
        target: element ? element.target : 0,
        booked: element ? element.booked : 0,
        delivered: element ? element.delivered : 0
      }
      temp.push(t);
    }
    return temp.reverse();
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(startOfMonth(start_date), 'yyyy-MM-dd'),
      "end_date": format(endOfMonth(end_date), 'yyyy-MM-dd')
    }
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
