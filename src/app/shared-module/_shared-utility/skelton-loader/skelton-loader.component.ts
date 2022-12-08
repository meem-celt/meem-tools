import { Component, OnInit, Input } from '@angular/core';
@Component({
  selector: 'app-skelton-loader',
  templateUrl: './skelton-loader.component.html',
  styleUrls: ['./skelton-loader.component.scss']
})
export class SkeltonLoaderComponent {
  @Input() width;
  @Input() height;
  @Input() circle: boolean;
  @Input() left;
  @Input() top;
  @Input() bottom;
  @Input() mClass;
  @Input() backgroundColor;
  @Input() backgroundAnimationColor;
  animationClass = {'#22263C':'top','#383B52':'top-header','#E5E7EF':'bottom'};
  constructor() { }
  getMyStyles() {
    const myStyles = {
      'width.px': this.width ? this.width : '',
      'height.px': this.height ? this.height : '',
      'height': this.height ? this.height : '',
      'border-radius': this.circle ? '50%' : '',
      'margin-left.px': this.left ? this.left : '',
      'margin-top.px': this.top ? this.top : '',
      'margin-bottom.px': this.bottom ? this.bottom : '',
      'background-color': this.backgroundColor ? this.backgroundColor : '#fff',
    };
    return myStyles;
  }
  getClasses() {
    let classDiv = [this.mClass ? this.mClass : '', this.getBackgroundAnimationClass()];
    return classDiv;
  }
  
  getBackgroundAnimationClass() {
    let backGroundClass =  Object.keys(this.animationClass).filter(el => el === this.backgroundAnimationColor);
    return backGroundClass.length ? this.animationClass[backGroundClass[0]] : '';
  } 
}
