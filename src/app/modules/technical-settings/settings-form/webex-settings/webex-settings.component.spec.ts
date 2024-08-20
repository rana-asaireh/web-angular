import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WebexSettingsComponent } from './webex-settings.component';

describe('WebexSettingsComponent', () => {
	let component: WebexSettingsComponent;
	let fixture: ComponentFixture<WebexSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [WebexSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(WebexSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
