import { Directive, TemplateRef, ViewContainerRef, Input } from '@angular/core';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Directive({
  selector: '[appPageComponentAction]'
})
export class PageComponentActionDirective {

  constructor(private pageConfig: PageComponentActionsService,
    private templateRef: TemplateRef<any>, 
    private viewContainer: ViewContainerRef) { 
    }

  @Input() set appPageComponentAction(property: string) {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      if (result.map(el => el.name).includes(property)) {
        // If condition is true add template to DOM
        this.viewContainer.createEmbeddedView(this.templateRef);
      } else {
        // Else remove template from DOM
        this.viewContainer.clear();
      }
    }, (error) => {
      // Else remove template from DOM
      this.viewContainer.clear();
    });
  }
}
