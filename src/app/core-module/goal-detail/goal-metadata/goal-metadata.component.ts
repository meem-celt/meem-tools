import { Component, OnInit, Input, OnChanges, ViewChild, ElementRef, ChangeDetectorRef, Renderer, Output, EventEmitter, Renderer2 } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-goal-metadata',
  templateUrl: './goal-metadata.component.html',
  styleUrls: ['./goal-metadata.component.scss']
})
export class GoalMetadataComponent implements OnInit {
  @Input() metaData;
  @Input() count;
  @Input() lineItemId;
  @Input() campainId;
  end = 11;
  @ViewChild('icon', { static: false }) icon: ElementRef;
  @Output() public expandEvent = new EventEmitter<Boolean>();
  @Output() public elementCount = new EventEmitter<number>();
  expandMetaData = false;

  constructor( private changeDetector : ChangeDetectorRef,
    private renderer: Renderer2) { }

  ngOnInit() {
   document.documentElement.style.setProperty('--cards-columns-count', '4');
   this.addIcons();
  }

  expandView(event) {
    this.expandMetaData = !this.expandMetaData;
    if (!this.expandMetaData) {
      document.documentElement.style.setProperty('--cards-columns-count', '4');
    }
    this.expandEvent.emit(this.expandMetaData);
    this.elementCount.emit(this.count);
    if (this.metaData) {
      if (this.expandMetaData) {
        if (this.count >= 12 && this.count <= 14) {
          this.end = 14;
        }
        else if (this.count >= 15 && this.count <= 17) {
          this.end = 17;
        }
        else if (this.count >= 18 && this.count <= 20) {
          this.end = 20;
        }
        else if (this.count >= 21 && this.count <= 23) {
          this.end = 23;
        }
      } else {
        this.end = 11;
      }
      this.addIcons();
    }
  }

  addIcons() {
    this.changeDetector.detectChanges();
    this.metaData.forEach(data => {
      if (data['name'] === 'Associations') {
        data.value.map(icon => {
          let iconComponent = this.renderer.createElement('i');
          this.renderer.addClass(iconComponent, 'icon');
          this.renderer.addClass(iconComponent, 'mr-3');
          this.renderer.addClass(iconComponent, 'mt-n2');
          this.renderer.appendChild(this.icon.nativeElement, iconComponent);
          this.renderer.addClass(iconComponent, icon);
        });
      }
    });
  }
}
