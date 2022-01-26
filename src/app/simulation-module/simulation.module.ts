import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimulationComponent } from './simulation/simulation.component';
import { SimulationRoutingModule } from './simulation-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CreateSimulationComponent } from './simulation/create-simulation/create-simulation.component';
import { RouterModule } from '@angular/router';
import { BasicSimulationComponent } from './simulation/create-simulation/basic-simulation/basic-simulation.component';
import { ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { WizardSingleEntityModule } from '../wizard-single-entity/wizard-single-entity.module';
import { SimulationDetailsComponent } from './simulation/simulation-details/simulation-details.component';
import { SimulationTargetingComponent } from './simulation/create-simulation/simulation-targeting/simulation-targeting.component';
import { SimulationTargetingFormComponent } from './simulation/create-simulation/simulation-targeting-form/simulation-targeting-form.component';


@NgModule({
  declarations: [SimulationComponent, CreateSimulationComponent, BasicSimulationComponent, SimulationDetailsComponent, SimulationTargetingComponent, SimulationTargetingFormComponent],
  imports: [
    CommonModule,
    SimulationRoutingModule,
    SharedModuleModule,
    RouterModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
    SnackbarModule,
    WizardSingleEntityModule
  ]
})
export class SimulationModule { }
