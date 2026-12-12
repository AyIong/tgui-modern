import { Button, Icon } from "tgui-core/components";
import { classes } from "tgui-core/react";

export const A = ({ loading }) => (
  <div className={classes(["a"])}>
    <Button icon="sync" iconSpin={loading} content="Reload" />
    <Icon name="cog" spin={loading} />
  </div>
);
