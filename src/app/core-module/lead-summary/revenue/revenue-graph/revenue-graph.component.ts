import { Component, OnInit, AfterViewInit, Input } from '@angular/core';

declare let d3: any;

@Component({
  selector: 'app-revenue-graph',
  templateUrl: './revenue-graph.component.html',
  styleUrls: ['./revenue-graph.component.scss']
})
export class RevenueGraphComponent implements AfterViewInit {
  @Input() data: any;
  current_month = 'March';

  constructor() { }

  ngAfterViewInit() {
    this.drawChart(this.data, 'CR');
  }
  
  drawChart(data, currenyFormat) {
    data = data.reverse();
    const height = parseInt(d3.select("#revenue_chart").style("height"));
    const width = parseInt(d3.select("#revenue_chart").style("width"));
    console.log(height, width);
    // padding inside graph
    let paddingTop = 24, paddingRight = 30, paddingBottom = 24, paddingLeft = 30;
    // calc inner width and height
    const innerHeight = height - (paddingTop + paddingBottom);
    const innerWidth = width - (paddingLeft + paddingRight);

    let tip = d3.tip()
    .attr('class', 'd3-tip')
    .offset([0, 40])
    .html(function(d) {
      let html = '<div class="month">' + d.month.toString() + '</div>';
      html += '<div class="target"> T: ' + d.target + currenyFormat + '</div>';
      html += '<div class="booked"> B: ' + d.booked + currenyFormat + '</div>';
      html += '<div class="delivered"> D: ' + d.delivered + currenyFormat + '</div>';
      return html;
    });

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
    // maxForY += maxForY * 0.10;
    console.log(maxTarget, maxBooked, maxDelivered, maxForY);

    const viewBox = "0 0 ".concat(width.toString(), " ").concat(height.toString(), " "); // view box rec size
    let svg = d3.select('.revenue-chart').append('svg').attr('height', height).attr('width', width).attr('id', 'chart').attr('preserveAspectRatio', 'xMidYMid meet').attr('viewBox', viewBox);
    let tooltip = d3.select('.revenue-chart').append('div').attr('class', 'chart_tooltip');

    let xScale = d3.scaleBand().domain(data, function (d) {
        return d.month;
      }).range([innerWidth, 0]).padding(0.5);
    let yScale = d3.scaleLinear().domain([maxForY, 0]).range([0, innerHeight]);
    
    xScale.domain(data.map(function (d) {
      return d.label;
    }));

    var g = svg.append("g");

    // create bottom axis
    const bottomAxis = "".concat(paddingLeft.toString(), ",").concat((innerHeight + paddingTop + 10).toString());
    g.append('g').attr('transform', "translate(".concat(bottomAxis).concat(")")).attr('class', 'x-axis').call(d3.axisBottom(xScale).tickSize(0));

    // // create top border
    // const topAxis = "".concat(paddingLeft.toString(), ",", (paddingTop-10).toString());
    // g.append('g').attr('transform', "translate(".concat(topAxis, ")")).attr('class', 'x-axis x-axis--top').call(d3.axisTop(xScale).tickSize(0)); 
    
    // create left y-axis
    const leftAxis = "".concat(paddingLeft.toString(), ",", paddingTop.toString());
    g.append("g").attr('transform', "translate(".concat(leftAxis, ")")).attr('class', 'y-axis').call(d3.axisLeft(yScale).ticks(4, ",.0f").tickSize(0)).append("text").text("value");

    // // create right y-axis
    // const rightAxis = "".concat((paddingLeft + innerWidth).toString(), ",", paddingTop.toString());
    // g.append("g").attr('transform', "translate(".concat(rightAxis, ")")).attr('class', 'y-axis y-axis--right').call(d3.axisRight(yScale).ticks(4, ",.0f").tickSize(0)).append("text");


    // add postfix CR and scale line in each y - axis
    d3.select('.y-axis').selectAll('.tick').nodes().forEach(function (el, index) {
      var str = el.getAttribute('transform');
      const strLength = str.length;
      const translateY = Number(str.substring(10, strLength - 1).split(',')[1]) + paddingTop; // add "CR" prefix to y-axis label
      el.querySelector('text').innerHTML += currenyFormat;
      g.append('rect').attr('class', 'scale-lines').attr('fill', '#383b52').attr('width', innerWidth).attr('height', 1).attr('transform', "translate(".concat(paddingLeft.toString(), ", ").concat(translateY.toString(), ")"));
    });

    d3.select('.y-axis--right').selectAll('.tick').nodes().forEach(element => {
      element.querySelector('text').innerHTML += currenyFormat;
    });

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
      .on('mouseover', tip.show)
      .on('mouseout', tip.hide);

    //booked bar
    g.selectAll(".bar").data(data).enter().append("rect")
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr('fill', '#37defc').attr("rx", 0).attr("ry", 0).attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.delivered);
      }).attr("width", xScale.bandwidth()).attr("height", function (d) {
        return innerHeight - yScale(d.delivered);
      }).on('mouseover', tip.show)
      .on('mouseout', tip.hide);;

    // target marker
    g.selectAll(".target-marker").data(data).enter().append("rect")
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr("rx", 0).attr("ry", 0).attr('fill', '#e9e9eb').attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.target);
      }).attr("width", xScale.bandwidth()).attr("height", 2)
      .on('mouseover', tip.show)
      .on('mouseout', tip.hide);

    // delivered marker
    g.selectAll(".booked-marker").data(data).enter().append("rect")
      .attr('transform', "translate(".concat(paddingLeft.toString(), ", 0)"))
      .attr("rx", 0)
      .attr("ry", 0)
      .attr('fill', '#19d27e')
      .attr("x", function (d) {
        return xScale(d.label);
      }).attr("y", function (d) {
        return paddingTop + yScale(d.booked);
      }).attr("width", xScale.bandwidth()).attr("height", 2)
      .on('mouseover', tip.show)
      .on('mouseout', tip.hide);

    d3.selectAll('.domain').nodes().forEach(element => {      
        element.style.display = 'none';
    });
  }

}
