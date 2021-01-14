import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormInputComponent } from './form-input.component';
import {TranslateModule} from '@ngx-translate/core';
import { TextBoxComponent } from './components/text-box';

describe('CoreInputsComponent', () => {
	let component: FormInputComponent;
	let fixture: ComponentFixture<FormInputComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormInputComponent, TextBoxComponent],
			imports: [TranslateModule.forRoot(),]
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormInputComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
