import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConsultingRoutingModule } from './consulting-routing-module';
import { Consulting } from './component/consulting/consulting';


@NgModule({
  declarations: [
    Consulting
  ],
  imports: [
    CommonModule,
    ConsultingRoutingModule
  ]
})
export class ConsultingModule { }
