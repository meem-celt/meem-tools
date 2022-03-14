import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { CreativeRepositoryService } from 'src/app/_services/creative-repository.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'creatives-footer',
  templateUrl: './creatives-footer.component.html',
  styleUrls: ['./creatives-footer.component.scss']
})
export class CreativesFooterComponent {

  @Input() form;
  @Input() files;
  @Input() activeFileIndex;
  @Input() isCreativeRepository: boolean = false;
  @Input() isSaveButtonDisabled: boolean = false;

  @Output() public submit = new EventEmitter<boolean>()
  @Output() public close = new EventEmitter<boolean>();

  disabled: boolean = false;

  constructor(
    private dataShare: DataShareService,
    public creativeService: CreativesService,
    public creativeRepositoryService: CreativeRepositoryService
    ) { }

  ngOnChanges(changes:SimpleChanges) {
    if (changes.form && changes.form.currentValue !== undefined) {
      this.form = changes.form.currentValue;
    }
  }

  handleSubmit() {
    this.submit.emit(true);
    this.disabled = true;

    // To prevent multiple API calls
    setTimeout(() => {
      this.disabled = false;
    }, 2000);
  }
}