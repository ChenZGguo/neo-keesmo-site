import { ExternalLink } from "lucide-react";

type FooterProps = {
  xiaohongshuUrl: string;
  taobaoUrl: string;
};

export function Footer({ xiaohongshuUrl, taobaoUrl }: FooterProps) {
  return (
    <footer className="site-footer">
      <div>
        <strong>Luma Iris</strong>
        <p>更多上眼效果、妆容灵感与购买信息，欢迎前往官方账号。</p>
      </div>
      <nav aria-label="官方账号">
        <a href={xiaohongshuUrl} target="_blank" rel="noreferrer">
          小红书官方号
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        <a href={taobaoUrl} target="_blank" rel="noreferrer">
          淘宝旗舰店
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </nav>
    </footer>
  );
}
