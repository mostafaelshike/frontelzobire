import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GuaranteeRoutingModule } from './guarantee-routing-module';
import { Guarantee } from './component/guarantee/guarantee';


@NgModule({
  declarations: [
    Guarantee
  ],
  imports: [
    CommonModule,
    GuaranteeRoutingModule
  ]
})
export class GuaranteeModule { }
