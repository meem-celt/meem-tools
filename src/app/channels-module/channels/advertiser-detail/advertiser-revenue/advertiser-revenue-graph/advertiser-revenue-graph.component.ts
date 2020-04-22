import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
declare let d3: any;
@Component({
  selector: 'app-advertiser-revenue-graph',
  templateUrl: './advertiser-revenue-graph.component.html',
  styleUrls: ['./advertiser-revenue-graph.component.scss']
})
export class AdvertiserRevenueGraphComponent {
  @Input() data: any;
  @Output()  public action = new EventEmitter<string>();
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
    data.forEach(d => {
      let month;
      if(d.monthly.includes('0')){
        month = (d.monthly.split('-')[1]).slice(1);
      } else {
        month = d.monthly;
      }
        d.label = monthNames[parseInt(month)-1].slice(0,3);
    });


   // const currentMonth = data.findIndex(function(d) { return d.month === monthNames[new Date().getMonth()]; });
    const currentMonth = data.findIndex(function(d) { 
      let month;
      if(d.monthly.includes('0')){
        month = (d.monthly.split('-')[1]).slice(1);
      } else {
        month = d.monthly;
      }
      return parseInt(month) === new Date().getMonth() + 1; 
    });
    const month = monthNames[currentMonth];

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
    const maxTarget = d3.max(data, function (d) {
      return d.target__sum;
    });
    var maxBooked = d3.max(data, function (d) {
      return d.bookedRevenue__sum;
    });
    var maxDelivered = d3.max(data, function (d) {
      return d.deliveredRevenue__sum;
    });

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
      }).attr("width", xScale.bandwidth()).attr("height", function(d) {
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
      }).attr("width", xScale.bandwidth()).attr("height", function(d) {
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

  actionPerformed(string) {
    this.action.emit(string);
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
