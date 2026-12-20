import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { GuaranteeRoutingModule } from './guarantee-routing-module';
import { Guarantee } from './component/guarantee/guarantee';

@NgModule({
  declarations: [Guarantee],
  imports: [CommonModule, RouterModule, GuaranteeRoutingModule]
})
export class GuaranteeModule { }
