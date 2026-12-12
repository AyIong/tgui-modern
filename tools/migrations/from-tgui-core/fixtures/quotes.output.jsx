import { Button, Icon } from "tgui-modern/components";
import { classes } from "tgui-modern/react";

export const A = ({ loading }) => (
  <div className={classes(["a"])}>
    <Button
      startIcon={{
        name: "sync",
        animation: loading ? "spin" : undefined
      }}>Reload</Button>
    <Icon name="cog" animation={loading ? "spin" : undefined} />
  </div>
);

