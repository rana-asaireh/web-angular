import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviousEmployeeFormComponent } from './previous-employee-form.component';

describe('PreviousEmployeeFormComponent', () => {
	let component: PreviousEmployeeFormComponent;
	let fixture: ComponentFixture<PreviousEmployeeFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PreviousEmployeeFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PreviousEmployeeFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
