import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyJobInterviewStageComponent } from './my-job-interview-stage.component';

describe('MyJobInterviewStageComponent', () => {
	let component: MyJobInterviewStageComponent;
	let fixture: ComponentFixture<MyJobInterviewStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MyJobInterviewStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MyJobInterviewStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
