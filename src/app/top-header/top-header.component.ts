import { Component, OnInit, HostListener, Renderer2, ElementRef, ViewChild } from '@angular/core';
import { DataShareService } from '../_services/dataShare.service';
import { Router, NavigationStart } from '@angular/router';
import { hasOwnProp } from 'ngx-bootstrap/chronos/utils/type-checks';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss']
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  date = new Date();
  dateString = this.date.getFullYear() + "-" + (this.date.getMonth() + 1) + '-' + this.date.getDate();
  addToggle = false;
  editPencil = false;
  title: string;
  @ViewChild('titleRef', { static: false }) titleRef: ElementRef;
  tooltip: HTMLElement;
  offset = 10;
  toolTipText: string;
  icon;

  constructor(private dataShare: DataShareService, private router: Router, private renderer : Renderer2) { 
    router.events.forEach((event) => {
      if (event instanceof NavigationStart) {
        this.icon = '';
      }
    });
  }

  ngOnInit() {
    this.dataShare.getToggleEditPencilTopHeaderState().subscribe(result => {
      this.editPencil = result;
    });
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result.hasOwnProperty('ellipsesText')) {
        this.title = result['ellipsesText'];
        this.toolTipText = result['tooltipText'];
      } else {
        this.title = result;
        this.toolTipText = result;
      }
      if (result.hasOwnProperty('icon')) {
        this.icon = result['icon'];
      }
    });
  }

  @HostListener("window:scroll", [])
  onWindowScroll() {
    this.sticky = window.pageYOffset >= 1;
    if (this.tooltip && this.toolTipText && this.title !== this.toolTipText && this.sticky) { this.hide(); }
  }
  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.toolTipText && this.title !== this.toolTipText && this.sticky) { this.show(); }
  }
​
  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip && this.toolTipText) { this.hide(); }
  }
​
  show() {
    this.create();
    this.setPosition();
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
  }

  hide() {
    this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    window.setTimeout(() => {
      if (this.tooltip) {
        this.renderer.removeChild(document.body, this.tooltip);
        this.tooltip = null;
      }
    }, 500);
  }

  create() {
    this.tooltip = this.renderer.createElement('span');

    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText(this.toolTipText) // textNode
    );
    this.renderer.appendChild(document.body, this.tooltip);
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
    this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
  }

  setPosition() {
    let paddingTop = 0;
    const hostPos = this.titleRef.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltip.getBoundingClientRect();
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let style = getComputedStyle(this.titleRef.nativeElement);
    if (style.paddingTop) {
      paddingTop = parseInt(style.paddingTop.split('p')[0]);
    }
    let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop; 
    let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // bottom position    
    let topForBottomTooltip = hostPos.top + scrollPos + paddingTop + parseInt(style.height);
    let leftForBottomTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // right position
    let topForRightTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForRightTooltip = hostPos.left + parseInt(style.width);

    //left position
    let topForLeftTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForLeftTooltip = hostPos.left + (hostPos.width - tooltipPos.width) - parseInt(style.width);
    if(topForTopTooltip > 0 && leftForTopTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForTopTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForTopTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
    } else if (topForBottomTooltip > 0 && leftForBottomTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForBottomTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForBottomTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-bottom`);
    } else if (topForLeftTooltip > 0 && leftForLeftTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForLeftTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForLeftTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-right`);
    } else if (topForRightTooltip > 0 && leftForRightTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForRightTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForRightTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-left`);
    }
  }

  toggle() {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState({'isOpened': true, 'activeURL': this.router.url});
  }
  toggleEdit() {
    this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
  }

}
