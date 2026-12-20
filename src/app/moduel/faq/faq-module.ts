import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { FaqRoutingModule } from './faq-routing-module';
import { Faq } from './component/faq/faq';

@NgModule({
  declarations: [Faq],
  imports: [CommonModule, FormsModule, RouterModule, FaqRoutingModule]
})
export class FaqModule { }
