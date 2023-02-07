import { Component, OnInit, Input, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { bottomHalfLoadingAnimation } from '../../_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-content-tree-wrapper',
  templateUrl: './content-tree-wrapper.component.html',
  styleUrls: ['./content-tree-wrapper.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class ContentTreeWrapperComponent implements OnInit {

  @Input() form: UntypedFormGroup;
  @Input() insideWizard;

  page_name = "contentTargeting";
  data: any;
  active: string;
  activeControlType: string;
  setPrependColor: boolean = false;
  clearAll: boolean = false;

  // Search String
  searchString: string = '';

  constructor (private cdr: ChangeDetectorRef,
    private service: ApiService
  ) { }

  ngOnInit(): void {
    this.getData(this.page_name);
  }

  getData(page_name) {
    this.service.getTabConfiguration(page_name).subscribe((result) => {
      if (result && Array.isArray(result) && result[0]) {
        this.data = result[0].tab;
        this.loadTab(this.data[0]);
      }
    });
  }

  searchContentTargeting(ev) {
    if (ev) {
      this.searchString = ev.target.value;
    } else {
      this.searchString = (<HTMLInputElement>document.getElementById('searchField')).value;
    }
  }

  loadTab(activeTab) {
    this.activeControlType = '';
    setTimeout(() => {
      this.active = activeTab.name;
      this.activeControlType = activeTab.controlType;
      this.searchString = '';
      this.cdr.detectChanges();
    }, 100);
  }
}