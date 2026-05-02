import { Button, ButtonProps } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

type Props = {
  icon?: boolean;
} & ButtonProps;

export const BackBtn = ({ icon, ...others }: Props) => {
  const navigate = useNavigate();

  return (
    <Button
      icon={icon ? <ArrowLeftOutlined /> : null}
      onClick={() => navigate(-1)}
      {...others}
    >
      Go back
    </Button>
  );
};
