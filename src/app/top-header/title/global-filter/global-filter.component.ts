import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-global-filter',
  templateUrl: './global-filter.component.html'
})
export class GlobalFilterComponent implements OnInit {
  @Input() pageName: string;
  form: FormGroup;
  formLoaded = false;
  formName: string;
  reset = 0;
  darkTheme = true;
  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.formName = this.pageName + 'GlobalFilter';
  }

  setForm(event: FormGroup) {
    this.form = event;
    this.formLoaded = true;
  }

  applyFilter(event: any) {
    this.dataShare.setGlobalFilter(event);
  }
}
