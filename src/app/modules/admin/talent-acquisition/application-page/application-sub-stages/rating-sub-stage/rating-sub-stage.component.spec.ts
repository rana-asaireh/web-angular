import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingSubStageComponent } from './rating-sub-stage.component';

describe('RatingSubStageComponent', () => {
	let component: RatingSubStageComponent;
	let fixture: ComponentFixture<RatingSubStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RatingSubStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RatingSubStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
