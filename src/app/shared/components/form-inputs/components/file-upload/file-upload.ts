import { InputBase } from '../../input-base';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';

export class FileUpload extends InputBase<string> {
	controlType = CONTROLLER_TYPES.FILE_UPLOAD;
}
