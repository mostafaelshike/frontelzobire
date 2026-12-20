import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ConsultingRoutingModule } from './consulting-routing-module';
import { Consulting } from './component/consulting/consulting';

@NgModule({
  declarations: [Consulting],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ConsultingRoutingModule
  ]
})
export class ConsultingModule { }
