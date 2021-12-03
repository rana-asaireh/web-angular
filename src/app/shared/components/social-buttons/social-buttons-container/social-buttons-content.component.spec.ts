import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SocialButtonsContentComponent } from './social-buttons-content.component';

describe('SocialButtonsContainerComponent', () => {
	let component: SocialButtonsContentComponent;
	let fixture: ComponentFixture<SocialButtonsContentComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SocialButtonsContentComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SocialButtonsContentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
