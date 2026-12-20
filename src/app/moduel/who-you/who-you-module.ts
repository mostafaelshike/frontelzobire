import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { WhoYouRoutingModule } from './who-you-routing-module';
import { WhoYou } from './component/who-you/who-you';

@NgModule({
  declarations: [WhoYou],
  imports: [CommonModule, RouterModule, WhoYouRoutingModule]
})
export class WhoYouModule { }
