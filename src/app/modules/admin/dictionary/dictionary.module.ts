import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';

import { DictionaryRoutingModule } from './dictionary-routing.module';
import { DictionaryListComponent } from './dictionary-list/dictionary-list.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [DictionaryListComponent],
	imports: [CommonModule, DictionaryRoutingModule, SharedModule, ReactiveFormsModule],
})
export class DictionaryModule {}
