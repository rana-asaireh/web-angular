/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SubmitHospitalModalComponent } from './submit-hospital-modal.component';

describe('SubmitHospitalModalComponent', () => {
	let component: SubmitHospitalModalComponent;
	let fixture: ComponentFixture<SubmitHospitalModalComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [SubmitHospitalModalComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitHospitalModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
