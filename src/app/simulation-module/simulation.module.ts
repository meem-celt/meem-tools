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
import { TargetingSimulationComponent } from './simulation/create-simulation/targeting-simulation/targeting-simulation.component';



@NgModule({
  declarations: [SimulationComponent, CreateSimulationComponent, BasicSimulationComponent, TargetingSimulationComponent],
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
