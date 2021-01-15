import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioComponent } from './radio.component';
import {TranslateModule} from '@ngx-translate/core';

describe('RadioComponent', () => {
	let component: RadioComponent;
	let fixture: ComponentFixture<RadioComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RadioComponent],
			imports: [TranslateModule.forRoot(),]
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RadioComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
