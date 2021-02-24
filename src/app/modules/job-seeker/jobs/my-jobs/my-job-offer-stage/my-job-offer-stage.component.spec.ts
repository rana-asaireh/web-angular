import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobOfferStageComponent } from './my-job-offer-stage.component';

describe('MyJobOfferStageComponent', () => {
	let component: MyJobOfferStageComponent;
	let fixture: ComponentFixture<MyJobOfferStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobOfferStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobOfferStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
