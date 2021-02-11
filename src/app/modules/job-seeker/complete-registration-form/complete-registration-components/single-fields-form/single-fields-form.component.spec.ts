import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleFieldsFormComponent } from './single-fields-form.component';

describe('SingleFieldsFormComponent', () => {
	let component: SingleFieldsFormComponent;
	let fixture: ComponentFixture<SingleFieldsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SingleFieldsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SingleFieldsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
