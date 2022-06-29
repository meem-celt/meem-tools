import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'creatives-footer',
  templateUrl: './creatives-footer.component.html',
  styleUrls: ['./creatives-footer.component.scss']
})
export class CreativesFooterComponent {
  @Output() close = new EventEmitter<null>();
  @Output() submit = new EventEmitter<null>();
  @Input() isDatatable: boolean;
  @Input() isEdit: boolean;
  @Input() disabled = false;

  constructor(private dataShare: DataShareService) { }

  handleSubmit() {
    this.disabled = true;
    this.dataShare.setLoaderState({ loading: true });

    setTimeout(() => {
      this.disabled = false;
      this.dataShare.setLoaderState({ loading: false });
    }, 2000);
  }
}
