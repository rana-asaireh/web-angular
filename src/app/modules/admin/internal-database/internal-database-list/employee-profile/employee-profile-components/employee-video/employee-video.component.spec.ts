import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeVideoComponent } from './employee-video.component';

describe('EmployeeVideoComponent', () => {
	let component: EmployeeVideoComponent;
	let fixture: ComponentFixture<EmployeeVideoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeVideoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeVideoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
