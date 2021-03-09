import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobSelectedStageComponent } from './my-job-selected-stage.component';

describe('MyJobSelectedStageComponent', () => {
	let component: MyJobSelectedStageComponent;
	let fixture: ComponentFixture<MyJobSelectedStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobSelectedStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobSelectedStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
