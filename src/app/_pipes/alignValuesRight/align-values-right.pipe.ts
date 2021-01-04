import { Pipe, PipeTransform, ViewChild, ElementRef } from '@angular/core';
import { Renderer2 } from '@angular/core';


@Pipe({
  name: 'alignValuesRight'
})
export class AlignValuesRightPipe implements PipeTransform {
  constructor(private renderer: Renderer2) { }

  alignNumberToRight(cell, paddingRight) {
    this.renderer.setStyle(cell.nativeElement, 'text-align', 'right');
    this.renderer.setStyle(cell.nativeElement, 'padding-right', `${paddingRight}px`);
  }

  transform(value, cell: ElementRef, cellColumn): unknown {
    if (cell && cell.nativeElement && cellColumn) {
      const parentWidth = cell.nativeElement.offsetWidth;
      if (parentWidth !== 0) {
        let fontSize = '10px';
        let element = document.createElement('canvas');
        let context = element.getContext("2d");
        context.font = `${fontSize} sans-serif`;
        let wordLength = context.measureText((cellColumn.name).toUpperCase()).width;
        if (cellColumn.width) {
          let paddingRight = (cellColumn.width - (wordLength + 25));   // 25 is padding of type  column element
          this.alignNumberToRight(cell, paddingRight);
        } else {
          if (cellColumn['min-width']) {
            this.renderer.setStyle(cell.nativeElement, 'width', (cellColumn['min-width'].toString()).concat('px'));
            let paddingRight = (cellColumn['min-width'] - (wordLength));
            this.alignNumberToRight(cell, paddingRight);
          }
        }
      }
    }
    return null;
  }

}